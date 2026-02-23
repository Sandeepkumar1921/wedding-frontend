import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let isRedirecting = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Sirf 401 pe redirect karo, 403 pe nahi
    if (
      error.response?.status === 401 &&
      !isRedirecting &&
      !window.location.pathname.includes('/login') &&
      !window.location.pathname.includes('/register')
    ) {
      isRedirecting = true;
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
