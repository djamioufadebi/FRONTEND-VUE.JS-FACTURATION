/* import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface User {
  id: number
  name: string
  email: string
  roles: 'admin' | 'user' | 'accountant' | 'client'
  permissions: string[]
  avatar?: string
  phone?: string
  hourly_rate?: number
  is_active: boolean
  dashboard_preferences: {
    widgets: string[]
    theme: 'light' | 'dark'
    language: 'fr' | 'en'
  }
  created_at: string
  updated_at: string
}

export interface Role {
  id: string
  name: string
  permissions: string[]
  description: string
}

export const useUserStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const currentUser = ref<User | null>(null)
  const roles = ref<Role[]>([
    {
      id: 'admin',
      name: 'Administrateur',
      description: 'Accès complet à toutes les fonctionnalités',
      permissions: ['*']
    },
    {
      id: 'user',
      name: 'Utilisateur',
      description: 'Accès aux fonctionnalités de base',
      permissions: ['clients.read', 'invoices.*', 'expenses.*', 'timesheets.*', 'reports.read']
    },
    {
      id: 'accountant',
      name: 'Comptable',
      description: 'Accès en lecture aux données financières',
      permissions: ['clients.read', 'invoices.read', 'expenses.read', 'reports.*', 'exports.*']
    },
    {
      id: 'client',
      name: 'Client',
      description: 'Accès limité aux factures le concernant',
      permissions: ['invoices.read.own', 'profile.read']
    }
  ])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const usersCount = computed(() => users.value.length)
  const activeUsers = computed(() => users.value.filter(u => u.is_active))

  const fetchUsers = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/users')
      users.value = response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des utilisateurs'
    } finally {
      loading.value = false
    }
  }

  const fetchUser = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/users/${id}`)
      currentUser.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de l\'utilisateur'
      return null
    } finally {
      loading.value = false
    }
  }

  const createUser = async (userData: Partial<User>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/users', userData)
      users.value.push(response.data)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de l\'utilisateur'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateUser = async (id: number, userData: Partial<User>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/users/${id}`, userData)
      const index = users.value.findIndex(u => u.id === id)
      if (index !== -1) {
        users.value[index] = response.data
      }
      if (currentUser.value?.id === id) {
        currentUser.value = response.data
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'utilisateur'
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteUser = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/users/${id}`)
      users.value = users.value.filter(u => u.id !== id)
      if (currentUser.value?.id === id) {
        currentUser.value = null
      }
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur'
      return false
    } finally {
      loading.value = false
    }
  }

  const updateDashboardPreferences = async (userId: number, preferences: User['dashboard_preferences']) => {
    try {
      const response = await api.put(`/users/${userId}/preferences`, { dashboard_preferences: preferences })
      const index = users.value.findIndex(u => u.id === userId)
      if (index !== -1) {
        users.value[index].dashboard_preferences = preferences
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour des préférences'
      return null
    }
  }

  const hasPermission = (permission: string, user?: User) => {
    const targetUser = user || currentUser.value
    if (!targetUser) return false
    
    if (targetUser.permissions.includes('*')) return true
    return targetUser.permissions.includes(permission)
  }

  const getRoleInfo = (roleId: string) => {
    return roles.value.find(r => r.id === roleId)
  }

  return {
    users,
    currentUser,
    roles,
    loading,
    error,
    usersCount,
    activeUsers,
    fetchUsers,
    fetchUser,
    createUser,
    updateUser,
    deleteUser,
    updateDashboardPreferences,
    hasPermission,
    getRoleInfo
  }
}) */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  roles: 'admin' | 'user' | 'accountant' | 'client'
  permissions: string[]
  avatar?: string
  phone?: string
  hourly_rate?: number
  is_active: boolean
  dashboard_preferences: {
    widgets: string[]
    theme: 'light' | 'dark'
    language: 'fr' | 'en'
  }
  created_at: string
  updated_at: string
}

export interface Role {
  id: string
  name: string
  permissions: string[]
  description: string
}

export const useUserStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const currentUser = ref<User | null>(null)
  const roles = ref<Role[]>([
    {
      id: 'admin',
      name: 'Administrateur',
      description: 'Accès complet à toutes les fonctionnalités',
      permissions: ['*']
    },
    {
      id: 'user',
      name: 'Utilisateur',
      description: 'Accès aux fonctionnalités de base',
      permissions: ['clients.read', 'invoices.*', 'expenses.*', 'timesheets.*', 'reports.read']
    },
    {
      id: 'accountant',
      name: 'Comptable',
      description: 'Accès en lecture aux données financières',
      permissions: ['clients.read', 'invoices.read', 'expenses.read', 'reports.*', 'exports.*']
    },
    {
      id: 'client',
      name: 'Client',
      description: 'Accès limité aux factures le concernant',
      permissions: ['invoices.read.own', 'profile.read']
    }
  ])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const usersCount = computed(() => (Array.isArray(users.value) ? users.value.length : 0))
  const activeUsers = computed(() => {
    if (!Array.isArray(users.value)) {
      console.warn('users.value is not an array:', users.value)
      return []
    }
    return users.value.filter(u => u.is_active)
  })

  const fetchUsers = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/users')
      // Vérifie si la réponse contient un champ 'data'
      users.value = Array.isArray(response.data) ? response.data : response.data.data || []
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des utilisateurs'
    } finally {
      loading.value = false
    }
  }

  const fetchUser = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/users/${id}`)
      currentUser.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de l\'utilisateur'
      return null
    } finally {
      loading.value = false
    }
  }

  const createUser = async (userData: Partial<User>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/users', userData)
      users.value.push(response.data)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de l\'utilisateur'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateUser = async (id: number, userData: Partial<User>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/users/${id}`, userData)
      const index = users.value.findIndex(u => u.id === id)
      if (index !== -1) {
        users.value[index] = response.data
      }
      if (currentUser.value?.id === id) {
        currentUser.value = response.data
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'utilisateur'
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteUser = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/users/${id}`)
      users.value = users.value.filter(u => u.id !== id)
      if (currentUser.value?.id === id) {
        currentUser.value = null
      }
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur'
      return false
    } finally {
      loading.value = false
    }
  }

  const updateDashboardPreferences = async (userId: number, preferences: User['dashboard_preferences']) => {
    try {
      const response = await api.put(`/users/${userId}/preferences`, { dashboard_preferences: preferences })
      const index = users.value.findIndex(u => u.id === userId)
      if (index !== -1) {
        users.value[index].dashboard_preferences = preferences
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour des préférences'
      return null
    }
  }

  const hasPermission = (permission: string, user?: User) => {
    const targetUser = user || currentUser.value
    if (!targetUser) return false
    
    if (targetUser.permissions.includes('*')) return true
    return targetUser.permissions.includes(permission)
  }

  const getRoleInfo = (roleId: string) => {
    return roles.value.find(r => r.id === roleId)
  }

  return {
    users,
    currentUser,
    roles,
    loading,
    error,
    usersCount,
    activeUsers,
    fetchUsers,
    fetchUser,
    createUser,
    updateUser,
    deleteUser,
    updateDashboardPreferences,
    hasPermission,
    getRoleInfo
  }
})