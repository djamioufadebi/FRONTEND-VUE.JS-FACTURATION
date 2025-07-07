import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, getCsrfCookie } from '../services/api';

export interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    roles?: string[] | { name: string }[] | undefined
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

    const login = async (email: string, password: string, router: any) => {
        if (!router || typeof router.push !== 'function') {
            throw new Error('Routeur non fourni ou invalide');
        }
        try {
            loading.value = true;
            error.value = null;

            await getCsrfCookie()

            const response = await api.post('/login', { email, password });

            token.value = response.data.token;
            user.value = response.data.user;
            cachedUser.value = response.data.user;
            //console.log('Réponse API login (user roles):', response.data.user.roles);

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
    };

    const logout = async (router: any = null) => {
        try {
          if (token.value) {
            await api.post('/logout', {}, {
              headers: { 'Authorization': `Bearer ${token.value}` },
              withCredentials: true,
            })
          }
        } catch (err: any) {
          console.error('Erreur lors de la déconnexion côté serveur:', err)
        } finally {
          token.value = null
          user.value = null
          cachedUser.value = null
          error.value = null
          localStorage.removeItem('token')
          localStorage.removeItem('csrf_token')
          delete api.defaults.headers.common['Authorization']
          delete api.defaults.headers.common['X-CSRF-TOKEN']
          await initialize() // Réinitialiser l'état
          if (router && typeof router.push === 'function') {
            router.push('/login')
          }
        }
    }

    const checkAuth = async () => {
        if (!token.value) return false

        try {
          api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
          const response = await api.get('/auth/me', { withCredentials: true })
          user.value = response.data
          cachedUser.value = response.data
          return true
        } catch (error) {
          logout(null)
          return false
        }
    }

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
          try {
            const response = await api.put(`/users/${user.value.id}`, updates, { withCredentials: true })
            user.value = { ...user.value, ...response.data }
            cachedUser.value = { ...user.value, ...response.data }
            error.value = null
          } catch (err: any) {
            error.value = 'Erreur lors de la mise à jour de l’utilisateur'
            throw err
          }
        }
    }

    const initialize = async () => {
        try {
          loading.value = true
          //console.log('Token initial:', token.value)
          if (!token.value) {
            console.log('Aucun token trouvé, utilisateur non connecté')
            user.value = null
            cachedUser.value = null
            isInitialized.value = true
            return false
          }

          if (cachedUser.value && token.value) {
            //console.log('Utilisation de l’utilisateur en cache')
            user.value = cachedUser.value
            isInitialized.value = true
            return true
          }

          //console.log('Tentative de récupération de l’utilisateur avec token:', token.value)
          api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
          const response = await api.get('/auth/me', {
            withCredentials: true,
          })
          console.log('Réponse de /auth/me:', response.data)
          user.value = response.data
          cachedUser.value = response.data
          isInitialized.value = true
          return true
        } catch (err: any) {
          console.error('Erreur d’initialisation de l’auth:', err.response?.data || err)
          user.value = null
          cachedUser.value = null
          error.value = err.response?.data?.message || 'Échec de l’initialisation de l’authentification'
          return false
        } finally {
          loading.value = false
        }
    }

    const getUserRoles = computed((): string[] => {
        //console.log('User roles data (raw):', user.value?.roles) // Log raw data
        if (!user.value?.roles || !Array.isArray(user.value.roles)) return []
        if (user.value.roles.every(r => typeof r === 'string')) {
          return user.value.roles as string[]
        }
        if (user.value.roles.every(r => typeof r === 'object' && 'name' in r)) {
          return (user.value.roles as { name: string }[]).map(r => r.name)
        }
        return []
    })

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