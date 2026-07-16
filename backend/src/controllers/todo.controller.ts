import { Response } from 'express';
import { validationResult } from 'express-validator';
import Todo from '../models/todo.model';
import { AuthRequest } from '../middleware/auth.middleware';

// GET /api/todos
export const getAllTodos = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, priority, search, sort = 'createdAt', order = 'desc' } = req.query;

    const filter: Record<string, unknown> = { userId: req.userId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const sortObj: Record<string, 1 | -1> = { [sort as string]: order === 'asc' ? 1 : -1 };

    const todos = await Todo.find(filter).sort(sortObj);

    // Stats are computed on all of the user's todos (unfiltered), not just the current view
    const allUserTodos = await Todo.find({ userId: req.userId });
    const stats = {
      total: allUserTodos.length,
      pending: allUserTodos.filter(t => t.status === 'pending').length,
      inProgress: allUserTodos.filter(t => t.status === 'in-progress').length,
      completed: allUserTodos.filter(t => t.status === 'completed').length,
    };

    res.json({ success: true, stats, todos });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/todos/:id
export const getTodoById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const todo = await Todo.findOne({ _id: req.params.id, userId: req.userId });
    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }
    res.json({ success: true, todo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/todos
export const createTodo = async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  try {
    const todo = await Todo.create({ ...req.body, userId: req.userId });
    res.status(201).json({ success: true, message: 'Todo created', todo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/todos/:id
export const updateTodo = async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return;
  }

  try {
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }
    res.json({ success: true, message: 'Todo updated', todo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PATCH /api/todos/:id/status
export const updateStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { status },
      { new: true }
    );
    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }
    res.json({ success: true, message: 'Status updated', todo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/todos/:id
export const deleteTodo = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const todo = await Todo.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }
    res.json({ success: true, message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/todos/completed/all
export const deleteCompleted = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await Todo.deleteMany({ status: 'completed', userId: req.userId });
    res.json({ success: true, message: `${result.deletedCount} completed todos deleted` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
