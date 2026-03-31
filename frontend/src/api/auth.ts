import api from './axios';

export const login = (data: object) => api.post('/auth/login/', data);
export const register = (data: object) => api.post('/auth/register/', data);
export const getMe = () => api.get('/auth/me/');