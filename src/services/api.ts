import axios from 'axios'

// Configuration de l'API - à adapter selon votre backend Laravel
export const api = axios.create({
  baseURL: 'http://localhost:8000/api', // URL de votre API Laravel
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Intercepteur pour gérer les erreurs globalement
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré, rediriger vers la page de connexion
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api