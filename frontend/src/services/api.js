import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  register: (userData) => api.post('/register', userData),
  login: (credentials) => api.post('/login', credentials),
};

export const accountService = {
  getBalance: (userId) => api.get(`/balance?userId=${userId}`),
  deposit: (userId, amount) => api.post(`/deposit`, { userId, amount }),
  withdraw: (userId, amount) => api.post(`/withdraw`, { userId, amount }),
};

export default api;
