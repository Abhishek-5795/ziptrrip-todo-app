import axios from 'axios';
import { getToken, clearSession } from './auth';

const API = axios.create({ baseURL: '/api' });

// Attach the JWT to every request
API.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is invalid/expired, bounce back to login
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      clearSession();
      window.location.href = '/auth.html';
    }
    return Promise.reject(err);
  }
);

export const getTodos = (params = {}) => API.get('/todos', { params });
export const getTodoById = (id) => API.get(`/todos/${id}`);
export const createTodo = (data) => API.post('/todos', data);
export const updateTodo = (id, data) => API.put(`/todos/${id}`, data);
export const updateStatus = (id, status) => API.patch(`/todos/${id}/status`, { status });
export const deleteTodo = (id) => API.delete(`/todos/${id}`);
export const deleteCompleted = () => API.delete('/todos/completed/all');
