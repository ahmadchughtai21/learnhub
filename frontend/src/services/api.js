import axios from 'axios';

const TOKEN_KEY = 'learnhub_token';
const USER_KEY = 'learnhub_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = (error.config && error.config.url) || '';
    const isAuthRequest = requestUrl.includes('/login') || requestUrl.includes('/register');

    if (
      error.response &&
      error.response.status === 401 &&
      !isAuthRequest &&
      localStorage.getItem(TOKEN_KEY)
    ) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) =>
  (error && error.response && error.response.data && error.response.data.message) ||
  (error && error.message) ||
  'Something went wrong. Please try again.';

export { TOKEN_KEY, USER_KEY };
export default api;
