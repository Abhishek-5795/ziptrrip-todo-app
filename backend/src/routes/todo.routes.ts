import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  updateStatus,
  deleteTodo,
  deleteCompleted,
} from '../controllers/todo.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// Every todo route requires a logged-in user
router.use(requireAuth);

const todoValidation = [
  body('title').notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title max 100 chars'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description max 500 chars'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium or high'),
  body('status').optional().isIn(['pending', 'in-progress', 'completed']).withMessage('Invalid status'),
  body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

const idValidation = [param('id').isMongoId().withMessage('Invalid todo ID')];

// GET all todos (with filters)
router.get('/', getAllTodos);

// DELETE all completed
router.delete('/completed/all', deleteCompleted);

// GET single todo
router.get('/:id', idValidation, getTodoById);

// POST create todo
router.post('/', todoValidation, createTodo);

// PUT update todo
router.put('/:id', [...idValidation, ...todoValidation], updateTodo);

// PATCH update status only
router.patch('/:id/status', [
  ...idValidation,
  body('status').isIn(['pending', 'in-progress', 'completed']).withMessage('Invalid status'),
], updateStatus);

// DELETE todo
router.delete('/:id', idValidation, deleteTodo);

export default router;
