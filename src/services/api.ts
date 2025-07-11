/* import axios from 'axios';

// URLs depuis les variables d'environnement
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
const sanctumBaseURL = import.meta.env.VITE_SANCTUM_BASE_URL || 'http://localhost:8000/';
export const ImageUrl = import.meta.env.VITE_IMAGE_BASE_URL || 'http://localhost:8000';

export const getImageRealUrl = (path: string) => `${ImageUrl}${path}`;

// Instance Axios pour les requêtes API
export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true,
});

// Instance Axios pour les requêtes Sanctum (CSRF)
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

// Intercepteur pour gérer les erreurs 401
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

// Fonction pour récupérer le cookie CSRF
export const getCsrfCookie = async () => {
  await sanctumApi.get('/sanctum/csrf-cookie');
}; */
import axios from 'axios';

// URLs depuis les variables d'environnement
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
const sanctumBaseURL = import.meta.env.VITE_SANCTUM_BASE_URL || 'http://localhost:8000/';
export const ImageUrl = import.meta.env.VITE_IMAGE_BASE_URL || 'http://localhost:8000';

export const getImageRealUrl = (path: string) => `${ImageUrl}${path}`;

// Instance Axios pour les requêtes API
export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true, // Nécessite HTTPS et SameSite approprié en production
});

// Instance Axios pour les requêtes Sanctum (CSRF)
export const sanctumApi = axios.create({
  baseURL: sanctumBaseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  const token = document.cookie
    .split('; ')
    .find((row) => row.startsWith('XSRF-TOKEN='))
    ?.split('=')[1];
  console.log('XSRF-TOKEN trouvé:', !!token); // Débogage
  if (token) {
    config.headers['X-CSRF-TOKEN'] = decodeURIComponent(token);
  } else {
    console.warn('Aucun XSRF-TOKEN trouvé, tentative de récupération...');
    await getCsrfCookie(); // Récupère le CSRF si absent
    const newToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('XSRF-TOKEN='))
      ?.split('=')[1];
    if (newToken) {
      config.headers['X-CSRF-TOKEN'] = decodeURIComponent(newToken);
    }
  }
  return config;
});

// Intercepteur pour gérer les erreurs 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('Erreur 401 détectée, déconnexion:', error.response.data);
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Fonction pour récupérer le cookie CSRF
export const getCsrfCookie = async () => {
  try {
    const response = await sanctumApi.get('/sanctum/csrf-cookie');
    console.log('CSRF cookie récupéré:', response.status);
  } catch (err) {
    console.error('Erreur lors de la récupération du CSRF:', err);
    throw err;
  }
};

