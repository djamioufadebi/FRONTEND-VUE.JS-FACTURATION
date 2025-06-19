import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api, getCsrfCookie } from '../services/api'

export interface User {
  id: number
  name: string
  email: string
  roles: string[] | null 
  accountant_email: string | undefined
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  const loading = ref(false)
  const error = ref<string | null>(null)
  const isInitialized = ref(false)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  const login = async (email: string, password: string) => {
    try {
      loading.value = true
      error.value = null
      await getCsrfCookie()
      const response = await api.post('/login', { email, password })

      token.value = response.data.token
      user.value = response.data.user

      localStorage.setItem('token', token.value ?? '')
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`

      return true
    } catch (err: any) {
      console.error('Login error:', err)
      error.value = err.response?.data?.message || 'Une erreur s\'est produite lors de la connexion'
      return false
    } finally {
      loading.value = false
    }
  }

  const initialize = async () => {
    try {
      loading.value = true
      if (!token.value) {
        user.value = null
        isInitialized.value = true
        return
      }

      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
      const response = await api.get('/auth/me') // Endpoint pour l'utilisateur authentifié
      user.value = response.data // Doit inclure id, name, email, roles
      isInitialized.value = true
    } catch (err: any) {
      console.error('Erreur d\'initialisation de l\'auth:', err)
      user.value = null
      error.value = err.response?.data?.message || 'Échec de l\'initialisation de l\'authentification'
    } finally {
      loading.value = false
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    error.value = null
    localStorage.removeItem('token')
    delete api.defaults.headers.common['Authorization']
  }

  const checkAuth = async () => {
    if (!token.value) return false

    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
      const response = await api.get('/auth/me')
      user.value = response.data
      return true
    } catch (error) {
      logout()
      return false
    }
  }

  const register = async (formData: FormData) => {
    try {
      loading.value = true
      error.value = null
      await getCsrfCookie()
      const response = await api.post('/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return response.data
    } catch (err: any) {
      console.error('Register error:', err)
      error.value = err.response?.data?.message || 'Échec de l\'inscription'
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    logout,
    checkAuth,
    register,
    isInitialized,
    initialize,
  }
})