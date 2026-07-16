import React from 'react';
import ReactDOM from 'react-dom/client';
import TodoList from './pages/TodoList';
import { requireAuth } from './api/auth';
import './index.css';

// Protected page: bounce to /auth.html if there's no session
if (requireAuth()) {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <TodoList />
    </React.StrictMode>
  );
}
