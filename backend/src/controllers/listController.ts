import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const createListValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Title must be 3-255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description must be max 5000 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Category must be max 100 characters'),
  body('isPublic').optional().isBoolean().withMessage('isPublic must be boolean'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.title')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Item title is required and must be max 255 characters'),
];

export const createList = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, category, coverImageUrl, isPublic, items, tags } =
      req.body;
    const userId = req.user!.id;

    await client.query('BEGIN');

    const listResult = await client.query(
      `INSERT INTO lists (user_id, title, description, category, cover_image_url, is_public)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, title, description, category, coverImageUrl, isPublic ?? true]
    );

    const list = listResult.rows[0];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await client.query(
        `INSERT INTO list_items (list_id, title, description, image_url, position, metadata)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          list.id,
          item.title,
          item.description,
          item.imageUrl,
          i + 1,
          item.metadata ? JSON.stringify(item.metadata) : null,
        ]
      );
    }

    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (const tagName of tags) {
        const tagResult = await client.query(
          `INSERT INTO tags (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [tagName.toLowerCase()]
        );
        const tagId = tagResult.rows[0].id;

        await client.query(
          'INSERT INTO list_tags (list_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [list.id, tagId]
        );
      }
    }

    await client.query('COMMIT');

    const fullList = await getListById(list.id);
    res.status(201).json(fullList);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create list error:', error);
    res.status(500).json({ error: 'Server error creating list' });
  } finally {
    client.release();
  }
};

export const getLists = async (req: AuthRequest, res: Response) => {
  try {
    const { category, userId, tag, sort = 'recent', page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = `
      SELECT l.*, u.username, u.display_name, u.avatar_url,
             (SELECT COUNT(*) FROM list_likes WHERE list_id = l.id) as like_count,
             (SELECT COUNT(*) FROM comments WHERE list_id = l.id) as comment_count,
             (SELECT COUNT(*) FROM list_items WHERE list_id = l.id) as item_count,
             COALESCE(
               (SELECT json_agg(t.name) FROM tags t
                JOIN list_tags lt ON t.id = lt.tag_id
                WHERE lt.list_id = l.id), '[]'
             ) as tags
      FROM lists l
      JOIN users u ON l.user_id = u.id
      WHERE l.is_public = true
    `;

    const params: any[] = [];
    let paramCount = 1;

    if (category) {
      query += ` AND l.category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (userId) {
      query += ` AND l.user_id = $${paramCount}`;
      params.push(userId);
      paramCount++;
    }

    if (tag) {
      query += ` AND l.id IN (
        SELECT lt.list_id FROM list_tags lt
        JOIN tags t ON lt.tag_id = t.id
        WHERE t.name = $${paramCount}
      )`;
      params.push(tag);
      paramCount++;
    }

    switch (sort) {
      case 'popular':
        query += ` ORDER BY like_count DESC, l.created_at DESC`;
        break;
      case 'trending':
        query += ` ORDER BY l.view_count DESC, like_count DESC`;
        break;
      default:
        query += ` ORDER BY l.created_at DESC`;
    }

    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(Number(limit), offset);

    const result = await pool.query(query, params);

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM lists WHERE is_public = true'
    );
    const total = parseInt(countResult.rows[0].count);

    res.json({
      lists: result.rows.map(formatList),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Get lists error:', error);
    res.status(500).json({ error: 'Server error fetching lists' });
  }
};

export const getList = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await pool.query(
      'UPDATE lists SET view_count = view_count + 1 WHERE id = $1',
      [id]
    );

    const list = await getListById(parseInt(id));

    if (!list) {
      return res.status(404).json({ error: 'List not found' });
    }

    res.json(list);
  } catch (error) {
    console.error('Get list error:', error);
    res.status(500).json({ error: 'Server error fetching list' });
  }
};

export const updateList = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { title, description, category, coverImageUrl, isPublic, items, tags } =
      req.body;
    const userId = req.user!.id;

    const listCheck = await client.query(
      'SELECT user_id FROM lists WHERE id = $1',
      [id]
    );

    if (listCheck.rows.length === 0) {
      return res.status(404).json({ error: 'List not found' });
    }

    if (listCheck.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this list' });
    }

    await client.query('BEGIN');

    await client.query(
      `UPDATE lists
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           category = COALESCE($3, category),
           cover_image_url = COALESCE($4, cover_image_url),
           is_public = COALESCE($5, is_public)
       WHERE id = $6`,
      [title, description, category, coverImageUrl, isPublic, id]
    );

    if (items && Array.isArray(items)) {
      await client.query('DELETE FROM list_items WHERE list_id = $1', [id]);

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        await client.query(
          `INSERT INTO list_items (list_id, title, description, image_url, position, metadata)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            id,
            item.title,
            item.description,
            item.imageUrl,
            i + 1,
            item.metadata ? JSON.stringify(item.metadata) : null,
          ]
        );
      }
    }

    if (tags && Array.isArray(tags)) {
      await client.query('DELETE FROM list_tags WHERE list_id = $1', [id]);

      for (const tagName of tags) {
        const tagResult = await client.query(
          `INSERT INTO tags (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [tagName.toLowerCase()]
        );
        const tagId = tagResult.rows[0].id;

        await client.query(
          'INSERT INTO list_tags (list_id, tag_id) VALUES ($1, $2)',
          [id, tagId]
        );
      }
    }

    await client.query('COMMIT');

    const updatedList = await getListById(parseInt(id));
    res.json(updatedList);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update list error:', error);
    res.status(500).json({ error: 'Server error updating list' });
  } finally {
    client.release();
  }
};

export const deleteList = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const listCheck = await pool.query(
      'SELECT user_id FROM lists WHERE id = $1',
      [id]
    );

    if (listCheck.rows.length === 0) {
      return res.status(404).json({ error: 'List not found' });
    }

    if (listCheck.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this list' });
    }

    await pool.query('DELETE FROM lists WHERE id = $1', [id]);

    res.json({ message: 'List deleted successfully' });
  } catch (error) {
    console.error('Delete list error:', error);
    res.status(500).json({ error: 'Server error deleting list' });
  }
};

async function getListById(id: number) {
  const result = await pool.query(
    `SELECT l.*, u.username, u.display_name, u.avatar_url,
            (SELECT COUNT(*) FROM list_likes WHERE list_id = l.id) as like_count,
            (SELECT COUNT(*) FROM comments WHERE list_id = l.id) as comment_count,
            COALESCE(
              (SELECT json_agg(t.name) FROM tags t
               JOIN list_tags lt ON t.id = lt.tag_id
               WHERE lt.list_id = l.id), '[]'
            ) as tags
     FROM lists l
     JOIN users u ON l.user_id = u.id
     WHERE l.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const list = result.rows[0];

  const itemsResult = await pool.query(
    `SELECT li.*,
            COALESCE((SELECT SUM(value) FROM votes WHERE list_item_id = li.id), 0) as vote_score,
            (SELECT COUNT(*) FROM votes WHERE list_item_id = li.id) as vote_count
     FROM list_items li
     WHERE li.list_id = $1
     ORDER BY li.position`,
    [id]
  );

  return {
    ...formatList(list),
    items: itemsResult.rows.map((item: any) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      imageUrl: item.image_url,
      position: item.position,
      metadata: item.metadata,
      voteScore: parseInt(item.vote_score),
      voteCount: parseInt(item.vote_count),
      createdAt: item.created_at,
    })),
  };
}

function formatList(list: any) {
  return {
    id: list.id,
    title: list.title,
    description: list.description,
    category: list.category,
    coverImageUrl: list.cover_image_url,
    isPublic: list.is_public,
    viewCount: list.view_count,
    likeCount: parseInt(list.like_count || 0),
    commentCount: parseInt(list.comment_count || 0),
    itemCount: parseInt(list.item_count || 0),
    tags: list.tags || [],
    author: {
      id: list.user_id,
      username: list.username,
      displayName: list.display_name,
      avatarUrl: list.avatar_url,
    },
    createdAt: list.created_at,
    updatedAt: list.updated_at,
  };
}
