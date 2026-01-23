import express from 'express';
import {
  createList,
  getLists,
  getList,
  updateList,
  deleteList,
  createListValidation,
} from '../controllers/listController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, createListValidation, createList);
router.get('/', getLists);
router.get('/:id', getList);
router.put('/:id', authenticate, updateList);
router.delete('/:id', authenticate, deleteList);

export default router;
