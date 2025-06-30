import axios from 'axios';

//const baseURL = 'http://localhost:8000/api/v1/'; // Pour les endpoints API
// En ligne
const baseURL = 'http://app.lan/v1'; // Pour les endpoints API
// Pour les images

/* export const ImageUrl = 'http://localhost:8000'; */
// En ligne
export const ImageUrl = 'http://app.lan';
// En ligne
const sanctumBaseURL = 'http://app.lan/'; // Pour Sanctum CSRF

export const getImageRealUrl = (path: string) => `${ImageUrl}${path}`; //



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

export default api;