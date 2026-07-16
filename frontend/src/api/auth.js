import axios from 'axios';

const API = axios.create({ baseURL: '/api/auth' });

const TOKEN_KEY = 'ziptrrip_token';
const USER_KEY = 'ziptrrip_user';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getUser = () => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const isLoggedIn = () => Boolean(getToken());

export const register = async (name, email, password) => {
  const res = await API.post('/register', { name, email, password });
  saveSession(res.data.token, res.data.user);
  return res.data;
};

export const login = async (email, password) => {
  const res = await API.post('/login', { email, password });
  saveSession(res.data.token, res.data.user);
  return res.data;
};

export const logout = () => {
  clearSession();
  window.location.href = '/auth.html';
};

/**
 * Guards a page: if there's no token, immediately redirect to the login page.
 * Call this at the very top of each protected page's entry file.
 */
export const requireAuth = () => {
  if (!isLoggedIn()) {
    window.location.href = '/auth.html';
    return false;
  }
  return true;
};
