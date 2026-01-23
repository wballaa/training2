import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const voteValidation = [
  body('value')
    .isIn([-1, 1])
    .withMessage('Vote value must be -1 or 1'),
];

export const voteOnItem = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { itemId } = req.params;
    const { value } = req.body;
    const userId = req.user!.id;

    const existingVote = await pool.query(
      'SELECT * FROM votes WHERE user_id = $1 AND list_item_id = $2',
      [userId, itemId]
    );

    if (existingVote.rows.length > 0) {
      if (existingVote.rows[0].value === value) {
        await pool.query(
          'DELETE FROM votes WHERE user_id = $1 AND list_item_id = $2',
          [userId, itemId]
        );
        return res.json({ message: 'Vote removed', action: 'removed' });
      } else {
        await pool.query(
          'UPDATE votes SET value = $1 WHERE user_id = $2 AND list_item_id = $3',
          [value, userId, itemId]
        );
        return res.json({ message: 'Vote updated', action: 'updated' });
      }
    }

    await pool.query(
      'INSERT INTO votes (user_id, list_item_id, value) VALUES ($1, $2, $3)',
      [userId, itemId, value]
    );

    res.json({ message: 'Vote added', action: 'added' });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Server error processing vote' });
  }
};

export const likeList = async (req: AuthRequest, res: Response) => {
  try {
    const { listId } = req.params;
    const userId = req.user!.id;

    const existingLike = await pool.query(
      'SELECT * FROM list_likes WHERE user_id = $1 AND list_id = $2',
      [userId, listId]
    );

    if (existingLike.rows.length > 0) {
      await pool.query(
        'DELETE FROM list_likes WHERE user_id = $1 AND list_id = $2',
        [userId, listId]
      );
      return res.json({ message: 'Like removed', liked: false });
    }

    await pool.query(
      'INSERT INTO list_likes (user_id, list_id) VALUES ($1, $2)',
      [userId, listId]
    );

    res.json({ message: 'List liked', liked: true });
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ error: 'Server error processing like' });
  }
};

export const commentValidation = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Comment must be 1-2000 characters'),
];

export const addComment = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { listId } = req.params;
    const { content, parentId } = req.body;
    const userId = req.user!.id;

    const result = await pool.query(
      `INSERT INTO comments (user_id, list_id, parent_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, listId, parentId || null, content]
    );

    const comment = result.rows[0];

    const userResult = await pool.query(
      'SELECT username, display_name, avatar_url FROM users WHERE id = $1',
      [userId]
    );
    const user = userResult.rows[0];

    res.status(201).json({
      id: comment.id,
      content: comment.content,
      parentId: comment.parent_id,
      author: {
        id: userId,
        username: user.username,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
      },
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
    });
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({ error: 'Server error adding comment' });
  }
};

export const getComments = async (req: AuthRequest, res: Response) => {
  try {
    const { listId } = req.params;

    const result = await pool.query(
      `SELECT c.*, u.username, u.display_name, u.avatar_url
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.list_id = $1
       ORDER BY c.created_at ASC`,
      [listId]
    );

    const comments = result.rows.map((comment: any) => ({
      id: comment.id,
      content: comment.content,
      parentId: comment.parent_id,
      author: {
        id: comment.user_id,
        username: comment.username,
        displayName: comment.display_name,
        avatarUrl: comment.avatar_url,
      },
      createdAt: comment.created_at,
      updatedAt: comment.updated_at,
    }));

    res.json({ comments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Server error fetching comments' });
  }
};

export const deleteComment = async (req: AuthRequest, res: Response) => {
  try {
    const { commentId } = req.params;
    const userId = req.user!.id;

    const commentCheck = await pool.query(
      'SELECT user_id FROM comments WHERE id = $1',
      [commentId]
    );

    if (commentCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (commentCheck.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this comment' });
    }

    await pool.query('DELETE FROM comments WHERE id = $1', [commentId]);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Server error deleting comment' });
  }
};

export const followUser = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;
    const followerId = req.user!.id;

    if (parseInt(userId) === followerId) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const existingFollow = await pool.query(
      'SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2',
      [followerId, userId]
    );

    if (existingFollow.rows.length > 0) {
      await pool.query(
        'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2',
        [followerId, userId]
      );
      return res.json({ message: 'Unfollowed', following: false });
    }

    await pool.query(
      'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)',
      [followerId, userId]
    );

    res.json({ message: 'Following', following: true });
  } catch (error) {
    console.error('Follow error:', error);
    res.status(500).json({ error: 'Server error processing follow' });
  }
};

export const getFollowers = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.username, u.display_name, u.avatar_url, f.created_at as followed_at
       FROM follows f
       JOIN users u ON f.follower_id = u.id
       WHERE f.following_id = $1
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json({
      followers: result.rows.map((row: any) => ({
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        avatarUrl: row.avatar_url,
        followedAt: row.followed_at,
      })),
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ error: 'Server error fetching followers' });
  }
};

export const getFollowing = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.username, u.display_name, u.avatar_url, f.created_at as followed_at
       FROM follows f
       JOIN users u ON f.following_id = u.id
       WHERE f.follower_id = $1
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json({
      following: result.rows.map((row: any) => ({
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        avatarUrl: row.avatar_url,
        followedAt: row.followed_at,
      })),
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ error: 'Server error fetching following' });
  }
};
