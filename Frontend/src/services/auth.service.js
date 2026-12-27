import { api } from './api';

export const authService = {
  async register(values) {
    const { data } = await api.post('/api/auth/register', values);
    localStorage.setItem('chat_token', data.token);
    localStorage.setItem('chat_user', JSON.stringify(data.user));
    return data;
  },
  async login(values) {
    const { data } = await api.post('/api/auth/login', values);
    localStorage.setItem('chat_token', data.token);
    localStorage.setItem('chat_user', JSON.stringify(data.user));
    return data;
  },
  async loginWithGoogle(credential) {
    const { data } = await api.post('/api/auth/google', { credential });
    localStorage.setItem('chat_token', data.token);
    localStorage.setItem('chat_user', JSON.stringify(data.user));
    return data;
  },
  async getCurrentUser() {
    const { data } = await api.get('/api/auth/me');
    localStorage.setItem('chat_user', JSON.stringify(data.user));
    return data.user;
  },
  getStoredToken() {
    return localStorage.getItem('chat_token');
  },
  getStoredUser() {
    const value = localStorage.getItem('chat_user');
    try {
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  },
  logout() {
    localStorage.removeItem('chat_token');
    localStorage.removeItem('chat_user');
  },
};
