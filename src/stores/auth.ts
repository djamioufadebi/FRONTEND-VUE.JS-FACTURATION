import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, getCsrfCookie } from '../services/api';
import { Role } from './users';

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  roles?: Role[];
  accountant_email: string | undefined;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const loading = ref(false);
  const error = ref<string | null>(null);
  const isInitialized = ref(false);
  const cachedUser = ref<User | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  /* const login = async (email: string, password: string, router: any) => {
    if (!router || typeof router.push !== 'function') {
      throw new Error('Routeur non fourni ou invalide');
    }
    try {
      loading.value = true;
      error.value = null;
      await getCsrfCookie();
      const response = await api.post('/login', { email, password });

      token.value = response.data.token;
      user.value = response.data.user;
      cachedUser.value = response.data.user;
      console.log('Réponse API login (user roles):', response.data.user.roles);

      localStorage.setItem('token', token.value ?? '');
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
      router.push('/dashboard');
      return true;

    } catch (err: any) {
      console.error('Login error:', err);
      error.value = err.response?.data?.message || 'Une erreur s\'est produite lors de la connexion';
      return false;
    } finally {
      loading.value = false;
    }
  }; */

  const login = async (email: string, password: string, router: any) => {
    if (!router || typeof router.push !== 'function') {
      throw new Error('Routeur non fourni ou invalide');
    }
    try {
      loading.value = true;
      error.value = null;
      await getCsrfCookie();
      const response = await api.post('/login', { email, password });

      token.value = response.data.token;
      user.value = response.data.user;
      cachedUser.value = response.data.user;

      console.log('Réponse API login (user roles):', response.data.user.roles);

      localStorage.setItem('token', token.value ?? '');
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
      router.push({ path: '/dashboard', replace: true });
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      error.value = err.response?.data?.message || 'Une erreur s\'est produite lors de la connexion';
      return false;
    } finally {
      loading.value = false;
    }
  };

  const initialize = async () => {
    try {
      loading.value = true;
      if (!token.value) {
        user.value = null;
        cachedUser.value = null;
        isInitialized.value = true;
        return false;
      }

      if (cachedUser.value && token.value) {
        user.value = cachedUser.value;
        isInitialized.value = true;
        return true;
      }

      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
      const response = await api.get('/auth/me');
      user.value = response.data;
      cachedUser.value = response.data;
      isInitialized.value = true;
      return true;
    } catch (err: any) {
      console.error('Erreur d\'initialisation de l\'auth:', err);
      user.value = null;
      cachedUser.value = null;
      error.value = err.response?.data?.message || 'Échec de l\'initialisation de l\'authentification';
      return false;
    } finally {
      loading.value = false;
    }
  };

  const logout = async (router: any = null) => {
    if (!router || typeof router.push !== 'function') {
      //console.warn('Routeur non fourni, redirection manuelle requise');
    }
    try {
      if (token.value) {
        await api.post('/logout', {}, {
          headers: { 'Authorization': `Bearer ${token.value}` },
        });
      }
    } catch (err: any) {
      console.error('Erreur lors de la déconnexion côté serveur:', err);
    } finally {
      token.value = null;
      user.value = null;
      cachedUser.value = null;
      error.value = null;
      localStorage.removeItem('token');
      localStorage.removeItem('csrf_token');
      delete api.defaults.headers.common['Authorization'];
      delete api.defaults.headers.common['X-CSRF-TOKEN'];
      await initialize();
      if (router) {
        router.push('/login');
      }
    }
  };

  /* const logout = async (router: any) => {
    if (!router || typeof router.push !== 'function') {
      console.warn('Routeur non fourni, redirection manuelle requise');
      return;
    }
    try {
      if (token.value) {
        await api.post('/logout', {}, {
          headers: { 'Authorization': `Bearer ${token.value}` },
        });
      }
    } catch (err: any) {
      console.error('Erreur lors de la déconnexion côté serveur:', err);
    } finally {
      token.value = null;
      user.value = null;
      cachedUser.value = null;
      error.value = null;
      localStorage.removeItem('token');
      localStorage.removeItem('csrf_token');
      delete api.defaults.headers.common['Authorization'];
      delete api.defaults.headers.common['X-CSRF-TOKEN'];
      await initialize();
      router.push('/login');
    }
  }; */

  const checkAuth = async () => {
    if (!token.value) return false;

    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
      const response = await api.get('/auth/me');
      user.value = response.data;
      cachedUser.value = response.data;
      return true;
    } catch (error) {
      logout(null);
      return false;
    }
  };

  const register = async (formData: FormData, router: any) => {
    if (!router || typeof router.push !== 'function') {
      throw new Error('Routeur non fourni ou invalide');
    }
    try {
      loading.value = true;
      error.value = null;
      await getCsrfCookie();
      const response = await api.post('/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      token.value = response.data.token;
      user.value = response.data.user;
      cachedUser.value = response.data.user;

      localStorage.setItem('token', token.value ?? '');
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
      router.push('/dashboard');
      return response.data;
    } catch (err: any) {
      console.error('Register error:', err);
      error.value = err.response?.data?.message || 'Échec de l\'inscription';
      return false;
    } finally {
      loading.value = false;
    }
  };

  const updateUser = async (updates: Partial<{ accountant_email: string }>) => {
    if (user.value) {
      user.value = { ...user.value, ...updates };
      try {

        error.value = null;
      } catch (err) {
        error.value = 'Erreur lors de la mise à jour de l\'utilisateur';
        throw err;
      }
    }
  };

  const getUserRoles = computed((): Role[] => {
    console.log('User roles data:', user.value?.roles);
    return user.value?.roles || [];
  });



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
    updateUser,
    isInitialized,
    initialize,
    getUserRoles
  };
});