import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../services/api';
import { useAuthStore } from '../stores/auth';

export interface Role {
  id: string;
  name: string;
  permissions: string[];
  description: string;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  accountant_email?: string;
  roles: (string | Role)[];
  permissions: string[];
  is_active: boolean;
  dashboard_preferences: {
    widgets: string[];
    theme: 'light' | 'dark';
    language: 'fr' | 'en';
    time_format?: '12h' | '24h';
    date_format?: 'DD/MM/YYYY' | 'MM/DD/YYYY';
    currency?: string;
    notifications?: boolean;
  } & {
    [key: string]: any;
  };
  created_at: string;
  updated_at: string;
  phone?: string;
  hourly_rate?: number;
  avatar?: string;
  password?: string;
  role?: string;
  company_detail?: any;
}

/* export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  accountant_email?: string;
  roles: (string | Role)[];
  permissions: string[];
  is_active: boolean;
  dashboard_preferences?: {
    widgets: string[];
    theme: 'light' | 'dark';
    language: 'fr' | 'en';
    time_format?: '12h' | '24h';
    date_format?: 'DD/MM/YYYY' | 'MM/DD/YYYY';
    currency?: string;
    notifications?: boolean;
  } & {
    [key: string]: any;
  };
  created_at: string;
  updated_at: string;
  phone?: string;
  hourly_rate?: number;
  avatar?: string;
  password?: string;
  role?: string;
  company_detail?: any;
} */

export const useUserStore = defineStore('users', () => {
  const authStore = useAuthStore();
  const users = ref<User[]>([]);
  const currentUser = ref<User | null>(null);
  const roles = ref<Role[]>([
    { id: 'admin', name: 'Administrateur', description: 'Accès complet', permissions: ['*'] },
    { id: 'owner', name: 'Propriétaire', description: 'Gestion totale', permissions: ['*'] },
    { id: 'collaborator', name: 'Collaborateur', description: 'Accès limité', permissions: ['clients.read', 'invoices.read', 'invoices.create', 'expenses.read', 'expenses.create', 'reports.read'] },
    { id: 'user', name: 'Utilisateur', description: 'Accès de base', permissions: ['clients.read', 'invoices.*', 'expenses.*', 'timesheets.*', 'reports.read'] },
    { id: 'client', name: 'Client', description: 'Accès factures', permissions: ['invoices.read.own', 'profile.read'] },
  ]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const usersCount = computed(() => (Array.isArray(users.value) ? users.value.length : 0));
  const activeUsers = computed(() => users.value.filter(u => u.is_active));

  const fetchUsers = async (filters: Record<string, any> = {}) => {
    if (loading.value) return;
    try {
      loading.value = true;
      error.value = null;
      const response = await api.get('/users', { params: filters });
      users.value = Array.isArray(response.data.data) ? response.data.data.map((u: any) => ({
        ...u,
        roles: u.roles && Array.isArray(u.roles)
          ? u.roles.map((role: string) => {
              const foundRole = roles.value.find(r => r.id === role || r.name === role);
              return foundRole || { id: role, name: role, permissions: [], description: '' };
            })
          : [],
      })) : [];
      console.log('Fetched users with roles:', users.value);
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des utilisateurs';
    } finally {
      loading.value = false;
    }
  };

  const fetchUser = async (id: number) => {
    try {
      loading.value = true;
      error.value = null;
      const response = await api.get(`/users/${id}`);
      const user = {
        ...response.data.data,
        roles: response.data.data.roles && Array.isArray(response.data.data.roles)
          ? response.data.data.roles.map((role: string) => {
              const foundRole = roles.value.find(r => r.id === role || r.name === role);
              return foundRole || { id: role, name: role, permissions: [], description: '' };
            })
          : [],
      };
      if (authStore.user && authStore.user.id === id) {
        currentUser.value = user;
        authStore.user = user; // Synchronisation
      }
      console.log('Fetched user:', user);
      return user;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de l\'utilisateur';
      return null;
    } finally {
      loading.value = false;
    }
  };

  const syncCurrentUser = () => {
    if (authStore.user) {
      currentUser.value = {
        ...authStore.user,
        dashboard_preferences: authStore.user.dashboard_preferences ?? {
          widgets: ['stats', 'recent-invoices', 'recent-expenses'],
          theme: 'light',
          language: 'fr',
          time_format: '24h',
          date_format: 'DD/MM/YYYY',
          currency: 'EUR',
          notifications: true,
        }
      };
      console.log('Synced currentUser:', currentUser.value);
    }
  };

  const createUser = async (userData: Partial<User>) => {
    try {
      loading.value = true;
      error.value = null;

      if (!userData.first_name || !userData.last_name || !userData.email || !userData.password) {
        error.value = 'Les champs nom, prénom, email et mot de passe sont requis';
        return null;
      }

      const formattedData = {
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        password: userData.password,
        accountant_email: userData.accountant_email || 'accountant@accelerate.com',
        is_active: typeof userData.is_active === 'string' ? userData.is_active === '1' : !!userData.is_active,
        dashboard_preferences: userData.dashboard_preferences || {
          widgets: ['stats', 'recent-invoices', 'recent-expenses'],
          theme: 'light',
          language: 'fr',
        },
        role: userData.role,
        hourly_rate: userData.hourly_rate || 0,
        phone: userData.phone || null,
      };

      const response = await api.post('/users/register', formattedData);
      const newUser = {
        ...response.data.data,
        roles: response.data.data.roles && Array.isArray(response.data.data.roles)
          ? response.data.data.roles.map((role: string) => {
              const foundRole = roles.value.find(r => r.id === role || r.name === role);
              return foundRole || { id: role, name: role, permissions: [], description: '' };
            })
          : [],
      };
      users.value.push(newUser);
      return newUser;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de l\'utilisateur';
      return null;
    } finally {
      loading.value = false;
    }
  };

  const updateUser = async (id: number, userData: Partial<User>) => {
    try {
      loading.value = true;
      error.value = null;
      const response = await api.put(`/users/${id}`, userData);
      const updatedUser = {
        ...response.data.data,
        roles: response.data.data.roles && Array.isArray(response.data.data.roles)
          ? response.data.data.roles.map((role: string) => {
              const foundRole = roles.value.find(r => r.id === role || r.name === role);
              return foundRole || { id: role, name: role, permissions: [], description: '' };
            })
          : [],
      };
      const index = users.value.findIndex(u => u.id === id);
      if (index !== -1) {
        users.value[index] = updatedUser;
      }
      if (authStore.user && authStore.user.id === id) {
        authStore.user = updatedUser;
        currentUser.value = updatedUser;
      }
      return updatedUser;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'utilisateur';
      return null;
    } finally {
      loading.value = false;
    }
  };

  const deleteUser = async (id: number) => {
    try {
      loading.value = true;
      error.value = null;
      await api.delete(`/users/${id}`);
      users.value = users.value.filter(u => u.id !== id);
      if (currentUser.value?.id === id) {
        currentUser.value = null;
        authStore.user = null;
      }
      return true;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur';
      return false;
    } finally {
      loading.value = false;
    }
  };

  const updateDashboardPreferences = async (userId: number, preferences: User['dashboard_preferences']) => {
    try {
      const response = await api.put(`/users/${userId}/preferences`, { dashboard_preferences: preferences });
      const index = users.value.findIndex(u => u.id === userId);
      if (index !== -1) {
        users.value[index].dashboard_preferences = preferences;
      }
      if (authStore.user && authStore.user.id === userId) {
        (authStore.user as User).dashboard_preferences = preferences;
        currentUser.value = authStore.user as User;
      }
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour des préférences';
      return null;
    }
  };

  const hasPermission = (permission: string, user?: User) => {
    const targetUser = user || currentUser.value;
    if (!targetUser) return false;
    if (targetUser.permissions.includes('*')) return true;
    return targetUser.permissions.includes(permission);
  };

  const getRoleInfo = (roleId: string) => {
    return roles.value.find(r => r.id === roleId);
  };

   //getUserById
   const getUserById = async (id: number) => {
     try {
       loading.value = true;
       error.value = null;
       const response = await api.get(`/users/${id}`);
       return response.data.data;
     } catch (err: any) {
       error.value = err.response?.data?.message || 'Erreur lors de la récupération de l\'utilisateur';
       return null;
     } finally {
       loading.value = false;
     }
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
    getUserById,
    syncCurrentUser,
    createUser,
    updateUser,
    deleteUser,
    updateDashboardPreferences,
    hasPermission,
    getRoleInfo,
  };
});