import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, getCsrfCookie } from '../services/api';
import { useUserStore } from '../stores/users';

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  accountant_email?: string;
  roles: string[];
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
  password?: string;
  role?: string;
  company_detail?: any;
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref<User | null>(null);
    const token = ref<string | null>(localStorage.getItem('token'));
    const loading = ref(false);
    const error = ref<string | null>(null);
    const isInitialized = ref(false);
    const cachedUser = ref<User | null>(null);

    const isAuthenticated = computed(() => !!token.value && !!user.value);

    const getUserRoles = computed((): string[] => {
        if (!user.value?.roles || !Array.isArray(user.value.roles)) return [];
        return user.value.roles;
    });

    const getUserPermissions = computed((): string[] => {
        if (!user.value?.permissions || !Array.isArray(user.value.permissions)) return [];
        return user.value.permissions;
    });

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
        user.value = response.data.data;
        cachedUser.value = response.data.data;

        localStorage.setItem('token', token.value ?? '');
        api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
        useUserStore().syncCurrentUser();
        router.push('/dashboard');
        return true;
        } catch (err: any) {
        console.error('Login error:', err.response?.data || err);
        error.value = err.response?.data?.message || 'Une erreur s\'est produite lors de la connexion';
        return false;
        } finally {
        loading.value = false;
        }
    };

    const logout = async (router: any = null) => {
        try {
        if (token.value) {
            await api.post('/logout', {}, {
            headers: { 'Authorization': `Bearer ${token.value}` },
            withCredentials: true,
            });
        }
        } catch (err: any) {
        console.error('Erreur lors de la déconnexion côté serveur:', err.response?.data || err);
        } finally {
        token.value = null;
        user.value = null;
        cachedUser.value = null;
        error.value = null;
        localStorage.removeItem('token');
        localStorage.removeItem('csrf_token');
        delete api.defaults.headers.common['Authorization'];
        delete api.defaults.headers.common['X-CSRF-TOKEN'];
        useUserStore().currentUser = null;
        isInitialized.value = false;
        if (router && typeof router.push === 'function') {
            router.push('/login');
        }
        }
    };

    const checkAuth = async () => {
        if (!token.value) return false;
        try {
        api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
        const response = await api.get('/auth/me', { withCredentials: true });
        user.value = response.data.data;
        cachedUser.value = response.data.data;
        useUserStore().syncCurrentUser(); // Synchronisation
        //console.log('Check auth user:', user.value);
        return true;
        } catch (error: any) {
        console.error('Check auth error:', error.response?.data || error);
        await logout(null);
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
            withCredentials: true,
        });
        token.value = response.data.token;
        user.value = response.data.data;
        cachedUser.value = response.data.data;
        localStorage.setItem('token', token.value ?? '');
        api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
        useUserStore().syncCurrentUser();
        router.push('/dashboard');
        return response.data.data;
        } catch (err: any) {
        console.error('Register error details:', {
            status: err.response?.status,
            data: err.response?.data,
            message: err.message,
        });
        error.value = err.response?.data?.message || 'Échec de l\'inscription';
        return false;
        } finally {
        loading.value = false;
        }
    };

    const updateUser = async (updates: Partial<User>) => {
        if (!user.value) return;
        try {
        loading.value = true;
        error.value = null;
        const response = await api.put(`/users/${user.value.id}`, updates, { withCredentials: true });
        user.value = { ...user.value, ...response.data.data };
        cachedUser.value = user.value as User;
        useUserStore().syncCurrentUser();
        } catch (err: any) {
        error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l’utilisateur';
        throw err;
        } finally {
        loading.value = false;
        }
    };

    const fetchUserProfile = async () => {
        if (!token.value) {
            error.value = 'Utilisateur non authentifié';
            return null;
        }
        try {
            loading.value = true;
            error.value = null;
            api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
            const response = await api.get('/profile', { withCredentials: true });

            const userData = Array.isArray(response.data.data) ? response.data.data[0] : response.data.data;
            if (!userData) throw new Error('Aucune donnée utilisateur trouvée');
            user.value = userData;
            cachedUser.value = userData;
            useUserStore().syncCurrentUser();
            return userData;
        } catch (err: any) {
            console.error('Erreur lors de la récupération du profil:', err.response?.data || err);
            error.value = err.response?.data?.message || 'Erreur lors de la récupération du profil';
            return null;
        } finally {
            loading.value = false;
        }
    };

    const initialize = async () => {
        try {
            loading.value = true;
            error.value = null;

            if (!token.value) {
                console.log('Aucun token trouvé, utilisateur non connecté');
                user.value = null;
                cachedUser.value = null;
                isInitialized.value = true;
                return false;
            }

            if (cachedUser.value && token.value) {
                console.log('Utilisation de l’utilisateur en cache:', cachedUser.value);
                user.value = cachedUser.value;
                isInitialized.value = true;
                useUserStore().syncCurrentUser();
                return true;
            }

            await getCsrfCookie();
            api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
            const response = await api.get('/auth/me', { withCredentials: true });
            console.log('Réponse de /auth/me:', response.data);
            user.value = response.data.data;
            cachedUser.value = response.data.data;
            isInitialized.value = true;
            useUserStore().syncCurrentUser();
            console.log('Initialized user:', user.value);
            return true;
        } catch (err: any) {
            console.error('Erreur d’initialisation de l’auth:', err.response?.data || err);
            user.value = null;
            cachedUser.value = null;
            token.value = null;
            localStorage.removeItem('token');
            error.value = err.response?.data?.message || 'Échec de l’initialisation de l’authentification';
            return false;
        } finally {
            loading.value = false;
        }
    };

    /* const initialize = async () => {
        try {
        loading.value = true;
        if (!token.value) {
            console.log('Aucun token trouvé, utilisateur non connecté');
            user.value = null;
            cachedUser.value = null;
            isInitialized.value = true;
            return false;
        }

        if (cachedUser.value && token.value) {
            console.log('Utilisation de l’utilisateur en cache:', cachedUser.value);
            user.value = cachedUser.value;
            isInitialized.value = true;
            useUserStore().syncCurrentUser(); // Synchronisation
            return true;
        }
        await getCsrfCookie(); // Assure le CSRF avant la requête
        api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
        const response = await api.get('/auth/me', { withCredentials: true });
        console.log('Réponse de /auth/me:', response.data);
        user.value = response.data.data;
        cachedUser.value = response.data.data;
        isInitialized.value = true;
        useUserStore().syncCurrentUser(); // Synchronisation
        console.log('Initialized user:', user.value);
        return true;
        } catch (err: any) {
        console.error('Erreur d’initialisation de l’auth:', err.response?.data || err);
        user.value = null;
        cachedUser.value = null;
        error.value = err.response?.data?.message || 'Échec de l’initialisation de l’authentification';
        return false;
        } finally {
        loading.value = false;
        }
    }; */

    const ensureAuthenticated = async () => {
        if (!isInitialized.value) await initialize();
        return isAuthenticated.value;
    };

  return {
    user,
    token,
    loading,
    error,
    ensureAuthenticated,
    isAuthenticated,
    fetchUserProfile,
    login,
    logout,
    checkAuth,
    register,
    updateUser,
    isInitialized,
    initialize,
    getUserRoles,
    getUserPermissions,
  };
});