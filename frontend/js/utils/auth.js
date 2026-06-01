// ═══════════════════════════════════════════════════════════
// Auth Utilities — Token & user state management
// ═══════════════════════════════════════════════════════════

import api from './api.js';

export function isLoggedIn() {
  return !!localStorage.getItem('accessToken');
}

export function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

export function isAdmin() {
  const user = getUser();
  return user && user.role === 'admin';
}

export async function login(email, password) {
  const data = await api.post('/auth/login', { email, password });
  api.setToken(data.accessToken);
  setUser(data.user);
  return data;
}

export async function register(userData) {
  const data = await api.post('/auth/register', userData);
  api.setToken(data.accessToken);
  setUser(data.user);
  return data;
}

export async function logout() {
  try {
    await api.post('/auth/logout');
  } catch (e) {
    // Ignore errors during logout
  }
  api.removeToken();
  localStorage.removeItem('user');
  window.location.href = '/';
}

export async function fetchCurrentUser() {
  if (!isLoggedIn()) return null;
  try {
    const data = await api.get('/auth/me');
    setUser(data.user);
    return data.user;
  } catch {
    return null;
  }
}
