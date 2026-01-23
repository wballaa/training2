import express from 'express';
import {
  voteOnItem,
  likeList,
  addComment,
  getComments,
  deleteComment,
  followUser,
  getFollowers,
  getFollowing,
  voteValidation,
  commentValidation,
} from '../controllers/socialController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/items/:itemId/vote', authenticate, voteValidation, voteOnItem);
router.post('/lists/:listId/like', authenticate, likeList);
router.post('/lists/:listId/comments', authenticate, commentValidation, addComment);
router.get('/lists/:listId/comments', getComments);
router.delete('/comments/:commentId', authenticate, deleteComment);
router.post('/users/:userId/follow', authenticate, followUser);
router.get('/users/:userId/followers', getFollowers);
router.get('/users/:userId/following', getFollowing);

export default router;
