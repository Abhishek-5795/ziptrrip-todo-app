import React from 'react';
import ReactDOM from 'react-dom/client';
import TodoDetail from './pages/TodoDetail';
import { requireAuth } from './api/auth';
import './index.css';

// Protected page: bounce to /auth.html if there's no session
if (requireAuth()) {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <TodoDetail />
    </React.StrictMode>
  );
}
