import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app';
import Todo from '../models/todo.model';
import User from '../models/user.model';

let mongoServer: MongoMemoryServer;
let token: string;
let userId: string;

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_for_jest';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Fresh user + token for every test so todos are always scoped correctly
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email: `test-${Date.now()}-${Math.random()}@example.com`,
    password: 'password123',
  });
  token = res.body.token;
  userId = res.body.user.id;
});

afterEach(async () => {
  await Todo.deleteMany({});
  await User.deleteMany({});
});

const auth = () => ({ Authorization: `Bearer ${token}` });

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'abhishek',
        email: 'abhishek@example.com',
        password: 'password123',
      });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('abhishek@example.com');
    });

    it('should fail with a duplicate email', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'abhishek',
        email: 'dup@example.com',
        password: 'password123',
      });
      const res = await request(app).post('/api/auth/register').send({
        name: 'abhishek 2',
        email: 'dup@example.com',
        password: 'password123',
      });
      expect(res.status).toBe(409);
    });

    it('should fail with a short password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'abhishek',
        email: 'short@example.com',
        password: '123',
      });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should log in with correct credentials', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login Test',
        email: 'login@example.com',
        password: 'password123',
      });
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'password123',
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('should fail with wrong password', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login Test',
        email: 'login2@example.com',
        password: 'password123',
      });
      const res = await request(app).post('/api/auth/login').send({
        email: 'login2@example.com',
        password: 'wrongpassword',
      });
      expect(res.status).toBe(401);
    });
  });
});

describe('Todo API (authenticated)', () => {
  describe('Auth guard', () => {
    it('should reject requests without a token', async () => {
      const res = await request(app).get('/api/todos');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/todos', () => {
    it('should create a todo successfully', async () => {
      const res = await request(app).post('/api/todos').set(auth()).send({
        title: 'Buy groceries',
        description: 'Milk, eggs, bread',
        priority: 'high',
      });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.todo.title).toBe('Buy groceries');
      expect(res.body.todo.status).toBe('pending');
    });

    it('should fail without title', async () => {
      const res = await request(app).post('/api/todos').set(auth()).send({ description: 'No title' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid priority', async () => {
      const res = await request(app).post('/api/todos').set(auth()).send({ title: 'Test', priority: 'urgent' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/todos', () => {
    it('should return only the logged-in user\'s todos', async () => {
      await Todo.create([
        { title: 'Todo 1', priority: 'low', userId },
        { title: 'Todo 2', priority: 'high', userId },
      ]);
      const res = await request(app).get('/api/todos').set(auth());
      expect(res.status).toBe(200);
      expect(res.body.todos.length).toBe(2);
      expect(res.body.stats.total).toBe(2);
    });

    it('should not return another user\'s todos', async () => {
      const otherUser = await User.create({ name: 'Other', email: 'other@example.com', password: 'password123' });
      await Todo.create({ title: 'Not mine', userId: otherUser._id });
      const res = await request(app).get('/api/todos').set(auth());
      expect(res.body.todos.length).toBe(0);
    });

    it('should filter todos by status', async () => {
      await Todo.create([
        { title: 'Todo 1', status: 'pending', userId },
        { title: 'Todo 2', status: 'completed', userId },
      ]);
      const res = await request(app).get('/api/todos?status=completed').set(auth());
      expect(res.body.todos.length).toBe(1);
      expect(res.body.todos[0].status).toBe('completed');
    });

    it('should search todos by title', async () => {
      await Todo.create([
        { title: 'Buy groceries', userId },
        { title: 'Clean house', userId },
      ]);
      const res = await request(app).get('/api/todos?search=groceries').set(auth());
      expect(res.body.todos.length).toBe(1);
      expect(res.body.todos[0].title).toBe('Buy groceries');
    });
  });

  describe('GET /api/todos/:id', () => {
    it('should return a single todo', async () => {
      const todo = await Todo.create({ title: 'Single todo', userId });
      const res = await request(app).get(`/api/todos/${todo._id}`).set(auth());
      expect(res.status).toBe(200);
      expect(res.body.todo.title).toBe('Single todo');
    });

    it('should return 404 for non-existent todo', async () => {
      const res = await request(app).get(`/api/todos/${new mongoose.Types.ObjectId()}`).set(auth());
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/todos/:id', () => {
    it('should update a todo', async () => {
      const todo = await Todo.create({ title: 'Old title', userId });
      const res = await request(app).put(`/api/todos/${todo._id}`).set(auth()).send({
        title: 'New title',
        priority: 'high',
      });
      expect(res.status).toBe(200);
      expect(res.body.todo.title).toBe('New title');
    });
  });

  describe('PATCH /api/todos/:id/status', () => {
    it('should update todo status', async () => {
      const todo = await Todo.create({ title: 'Status test', userId });
      const res = await request(app).patch(`/api/todos/${todo._id}/status`).set(auth()).send({ status: 'completed' });
      expect(res.status).toBe(200);
      expect(res.body.todo.status).toBe('completed');
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('should delete a todo', async () => {
      const todo = await Todo.create({ title: 'Delete me', userId });
      const res = await request(app).delete(`/api/todos/${todo._id}`).set(auth());
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('DELETE /api/todos/completed/all', () => {
    it('should delete all completed todos for the logged-in user', async () => {
      await Todo.create([
        { title: 'Done 1', status: 'completed', userId },
        { title: 'Done 2', status: 'completed', userId },
        { title: 'Pending', status: 'pending', userId },
      ]);
      const res = await request(app).delete('/api/todos/completed/all').set(auth());
      expect(res.status).toBe(200);
      const remaining = await Todo.countDocuments({ userId });
      expect(remaining).toBe(1);
    });
  });
});
