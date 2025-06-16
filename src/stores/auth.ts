import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, getCsrfCookie } from '../services/api';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  const login = async (email: string, password: string) => {
    try {
      loading.value = true;
      error.value = null;
      await getCsrfCookie();
      const response = await api.post('/login', { email, password }); 

      token.value = response.data.token;
      user.value = response.data.user;

      localStorage.setItem('token', token.value ?? '');
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;

      return true;
    } catch (err) {
      console.error('Login error:', err);
      if (typeof err === 'object' && err !== null && 'response' in err) {
        // @ts-ignore
        error.value = (err as any).response?.data?.message || 'Une erreur s\'est produite';
      } else {
        error.value = 'Une erreur s\'est produite';
      }
      return false;
    } finally {
      loading.value = false;
    }
  };

  const logout = () => {
    token.value = null;
    user.value = null;
    error.value = null;
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
  };

  const checkAuth = async () => {
    if (!token.value) return false;

    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
      const response = await api.get('/auth/me'); // Ajusté à /v1/auth/me
      user.value = response.data;
      return true;
    } catch (error) {
      logout();
      return false;
    }
  };

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    login,
    logout,
    checkAuth,
  };
});