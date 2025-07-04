import axios from 'axios';
const baseURL = 'http://localhost:8000/api/v1/';
export const ImageUrl = 'http://localhost:8000';
const sanctumBaseURL = 'http://localhost:8000/';

export const getImageRealUrl = (path: string) => `${ImageUrl}${path}`;

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const getCsrfCookie = async () => {
  try {
    await axios.get(`${sanctumBaseURL}sanctum/csrf-cookie`, { withCredentials: true });
  } catch (error) {
    console.error('Error fetching CSRF cookie:', error);
    throw error;
  }
};

/* import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
const sanctumBaseURL = import.meta.env.VITE_SANCTUM_BASE_URL || 'http://localhost:8000/';
export const ImageUrl = import.meta.env.VITE_IMAGE_BASE_URL || 'http://localhost:8000/';

export const getImageRealUrl = (path: string) => `${ImageUrl}${path}`;

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true,
});

export const sanctumApi = axios.create({
  baseURL: sanctumBaseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true,
});

api.interceptors.request.use(config => {
  const token = document.cookie
    .split('; ')
    .find(row => row.startsWith('XSRF-TOKEN='))
    ?.split('=')[1];
  if (token) {
    config.headers['X-CSRF-TOKEN'] = decodeURIComponent(token);
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const getCsrfCookie = async () => {
  await sanctumApi.get('/sanctum/csrf-cookie');
};

export default api;
 */