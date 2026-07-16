import React from 'react';
import ReactDOM from 'react-dom/client';
import Auth from './pages/Auth';
import { isLoggedIn } from './api/auth';
import './index.css';

// Already logged in? No need to see the login screen again.
if (isLoggedIn()) {
  window.location.href = '/';
} else {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <Auth />
    </React.StrictMode>
  );
}
