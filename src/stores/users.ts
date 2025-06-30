/* import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    accountant_email?: string;
    roles?: Role[];
    permissions: string[];
    is_active: boolean;
    dashboard_preferences?: {
        widgets: string[];
        theme: 'light' | 'dark';
        language: 'fr' | 'en';
      };
    created_at: string;
    updated_at: string;
    phone?: string;
    hourly_rate?: number;
    avatar?: string;
    password?: string // Ajouté comme optionnel pour la création
    role?: string // Ajouté pour correspondre au formulaire
  }

  export interface Role {
    id: string;
    name: string;
    permissions: string[];
    description: string;
  }

export const useUserStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const currentUser = ref<User | null>(null)
  const roles = ref<Role[]>([
    { id: 'admin', name: 'Administrateur', description: 'Accès complet', permissions: ['*'] },
    { id: 'owner', name: 'Propriétaire', description: 'Gestion totale', permissions: ['*'] },
    { id: 'collaborator', name: 'Collaborateur', description: 'Accès limité', permissions: ['clients.read', 'invoices.read', 'invoices.create', 'expenses.read', 'expenses.create', 'reports.read'] },
    { id: 'user', name: 'Utilisateur', description: 'Accès de base', permissions: ['clients.read', 'invoices.*', 'expenses.*', 'timesheets.*', 'reports.read'] },
    { id: 'client', name: 'Client', description: 'Accès factures', permissions: ['invoices.read.own', 'profile.read'] }
  ]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const usersCount = computed(() => (Array.isArray(users.value) ? users.value.length : 0))
  const activeUsers = computed(() => users.value.filter(u => u.is_active))

  const fetchUsers = async (filters: Record<string, any> = {}) => {
    if (loading.value) return;
    try {
      loading.value = true;
      error.value = null;
      const response = await api.get('/users', { params: filters });
      users.value = Array.isArray(response.data) ? response.data.map((u: any) => ({
        ...u,
        roles: u.roles && Array.isArray(u.roles) ? u.roles : [],
      })) : response.data.data || [];
      console.log('Fetched users with roles:', users.value);

    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des utilisateurs';
    } finally {
      loading.value = false;
    }
  };

  const fetchUser = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/users/${id}`)

      currentUser.value = response.data
      console.log('Fetched user:', response.data)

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

      // Validation minimale côté client
      if (!userData.first_name || !userData.last_name || !userData.email || !userData.password) {
        error.value = 'Les champs nom, prénom, email et mot de passe sont requis'
        return null
      }

      // Formater les données pour le backend
      const formattedData = {
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        password: userData.password,
        accountant_email: userData.accountant_email || 'contact@accelerate.com',
        is_active: userData.is_active === '1' || userData.is_active === true,
        dashboard_preferences: userData.dashboard_preferences || {
          widgets: ['stats', 'recent-invoices', 'recent-expenses'],
          theme: 'light',
          language: 'fr',
        },
        role: userData.roles,
        hourly_rate: userData.hourly_rate || 0,
        phone: userData.phone || null,
      }

      const response = await api.post('/users', formattedData)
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
      //console.log('Updated user:', response.data)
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
      console.log('Updated dashboard preferences for user:', userId, preferences)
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
    return roles.value.find(r => r.id === roleId);
  };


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
    accountant_email?: string
    roles?: Role[]
    permissions: string[]
    is_active: boolean
    dashboard_preferences?: {
      widgets: string[]
      theme: 'light' | 'dark'
      language: 'fr' | 'en'
    }
    created_at: string
    updated_at: string
    phone?: string
    hourly_rate?: number
    avatar?: string
    password?: string // Ajouté comme optionnel pour la création
    role?: string // Ajouté pour correspondre au formulaire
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
      { id: 'admin', name: 'Administrateur', description: 'Accès complet', permissions: ['*'] },
      { id: 'owner', name: 'Propriétaire', description: 'Gestion totale', permissions: ['*'] },
      { id: 'collaborator', name: 'Collaborateur', description: 'Accès limité', permissions: ['clients.read', 'invoices.read', 'invoices.create', 'expenses.read', 'expenses.create', 'reports.read'] },
      { id: 'user', name: 'Utilisateur', description: 'Accès de base', permissions: ['clients.read', 'invoices.*', 'expenses.*', 'timesheets.*', 'reports.read'] },
      { id: 'client', name: 'Client', description: 'Accès factures', permissions: ['invoices.read.own', 'profile.read'] },
    ])
    const loading = ref(false)
    const error = ref<string | null>(null)

    const usersCount = computed(() => (Array.isArray(users.value) ? users.value.length : 0))
    const activeUsers = computed(() => users.value.filter(u => u.is_active))

    const fetchUsers = async (filters: Record<string, any> = {}) => {
      if (loading.value) return
      try {
        loading.value = true
        error.value = null
        const response = await api.get('/users', { params: filters })
        users.value = Array.isArray(response.data) ? response.data.map((u: any) => ({
          ...u,
          roles: u.roles && Array.isArray(u.roles) ? u.roles : [],
        })) : response.data.data || []
        console.log('Fetched users with roles:', users.value)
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
        console.log('Fetched user:', response.data)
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

        // Validation minimale côté client
        if (!userData.first_name || !userData.last_name || !userData.email || !userData.password) {
          error.value = 'Les champs nom, prénom, email et mot de passe sont requis'
          return null
        }

        // Formater les données pour le backend
        const formattedData = {
          first_name: userData.first_name,
          last_name: userData.last_name,
          email: userData.email,
          password: userData.password,
          accountant_email: userData.accountant_email || 'accountant@accelerate.com',
          is_active: typeof userData.is_active === 'string' ? userData.is_active === '1' : !!userData.is_active, // Gestion de string ou boolean
          dashboard_preferences: userData.dashboard_preferences || {
            widgets: ['stats', 'recent-invoices', 'recent-expenses'],
            theme: 'light',
            language: 'fr',
          },
          // Mapper role vers roles si nécessaire (à ajuster côté backend)
          role: userData.role, // Envoyer le role comme ID
          hourly_rate: userData.hourly_rate || 0,
          phone: userData.phone || null,
        }

        const response = await api.post('/users/register', formattedData)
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
      getRoleInfo,
    }
  })

