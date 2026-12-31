import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const errorText = e => e.response?.data?.message || 'Cannot reach the server';
export default api;
