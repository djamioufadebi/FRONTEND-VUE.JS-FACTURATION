<template>
    <div class="max-w-7xl mx-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold text-gray-900">Modifier l'utilisateur</h1>
        <router-link
          to="/users"
          class="inline-flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
        >
          <ArrowLeftIcon class="h-5 w-5 mr-2" /> Retour
        </router-link>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-lg text-gray-600">Chargement...</span>
      </div>

      <form v-else @submit.prevent="updateUser" class="bg-white shadow-md rounded-lg p-6 space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Nom et Prénom -->
          <div>
            <label for="first_name" class="block text-sm font-medium text-gray-700">Nom *</label>
            <input
              v-model="user.first_name"
              type="text"
              id="first_name"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.first_name ? 'border-red-500' : 'border-gray-300'
              ]"
              @input="clearError('first_name')"
            />
            <span v-if="errors.first_name" class="text-red-500 text-sm">{{ errors.first_name }}</span>
          </div>
          <div>
            <label for="last_name" class="block text-sm font-medium text-gray-700">Prénom *</label>
            <input
              v-model="user.last_name"
              type="text"
              id="last_name"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.last_name ? 'border-red-500' : 'border-gray-300'
              ]"
              @input="clearError('last_name')"
            />
            <span v-if="errors.last_name" class="text-red-500 text-sm">{{ errors.last_name }}</span>
          </div>

          <!-- Email et Mot de passe -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
            <input
              v-model="user.email"
              type="email"
              id="email"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.email ? 'border-red-500' : 'border-gray-300'
              ]"
              @input="clearError('email')"
            />
            <span v-if="errors.email" class="text-red-500 text-sm">{{ errors.email }}</span>
          </div>
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">Mot de passe *</label>
            <input
              v-model="user.password"
              type="password"
              id="password"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.password ? 'border-red-500' : 'border-gray-300'
              ]"
              @input="clearError('password')"
            />
            <span v-if="errors.password" class="text-red-500 text-sm">{{ errors.password }}</span>
          </div>

          <!-- Email expert-comptable et Statut -->
          <div>
            <label for="accountant_email" class="block text-sm font-medium text-gray-700">Email expert-comptable *</label>
            <input
              v-model="user.accountant_email"
              type="email"
              id="accountant_email"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.accountant_email ? 'border-red-500' : 'border-gray-300'
              ]"
              @input="clearError('accountant_email')"
            />
            <span v-if="errors.accountant_email" class="text-red-500 text-sm">{{ errors.accountant_email }}</span>
          </div>
          <div class="flex items-center">
            <label for="is_active" class="block text-sm font-medium text-gray-700">Actif</label>
            <input
              v-model="user.is_active"
              type="checkbox"
              id="is_active"
              class="ml-2 h-5 w-5 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <!-- Thème et Rôle -->
           <!--  v-model="user.dashboard_preferences.theme" -->
          <div>
            <label for="theme" class="block text-sm font-medium text-gray-700">Thème du tableau de bord *</label>
            <select
              id="theme"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.theme ? 'border-red-500' : 'border-gray-300'
              ]"

              @change="clearError('theme')"
            >
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
            </select>
            <span v-if="errors.theme" class="text-red-500 text-sm">{{ errors.theme }}</span>
          </div>
          <div>
            <label for="role" class="block text-sm font-medium text-gray-700">Rôle *</label>
            <select
              v-model="user.role"
              id="role"
              required
              :class="[
                'mt-1 block w-full border rounded-md shadow-sm focus:ring-2 focus:ring-primary-500',
                errors.role ? 'border-red-500' : 'border-gray-300'
              ]"
              @change="clearError('role')"
            >
              <option value="">Sélectionner un rôle</option>
              <option value="admin">Administrateur</option>
              <option value="user">Utilisateur</option>
              <option value="owner">Propriétaire</option>
            </select>
            <span v-if="errors.role" class="text-red-500 text-sm">{{ errors.role }}</span>
          </div>

          <!-- Boutons d'action -->
          <div class="col-span-2 flex justify-end space-x-4">
            <button
              type="button"
              @click="router.push({ name: 'Users' })"
              class="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="loading"
              class="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <span v-if="loading" class="animate-spin h-5 w-5 mr-2 border-b-2 border-white rounded-full"></span>
              Enregistrer
            </button>
          </div>
        </div>
      </form>

      <div v-if="error" class="mt-4 text-red-500 text-sm">{{ error }}</div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, onMounted, computed } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { User, useUserStore } from '../../stores/users';
  import { ArrowLeftIcon } from '@heroicons/vue/24/outline';

  const userStore = useUserStore();
  const route = useRoute();
  const router = useRouter();

  const loading = ref(false);
  const error = ref<string | null>(null);
  const errors = ref<Record<string, string>>({});

  const user = ref<User>({
    //corrige-moi
    // les valeurs par défaut pour l'utilisateur

    id: 0,
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    accountant_email: '',
    is_active: true,
    dashboard_preferences: {
      widgets: [],
      theme: 'light',
      language: 'fr',
      time_format: '24h',
      date_format: 'DD/MM/YYYY',
      notifications: true
    },
    roles: [],
    permissions: [],
    created_at: '',
    updated_at: '',
    role: ''
  });

  const validateForm = computed(() => {
    const newErrors: Record<string, string> = {};
    if (!user.value.first_name) newErrors.first_name = 'Le nom est requis.';
    if (!user.value.last_name) newErrors.last_name = 'Le prénom est requis.';
    if (!user.value.email) newErrors.email = 'L\'email est requis.';
    if (!user.value.accountant_email) newErrors.accountant_email = 'L\'email de l\'expert-comptable est requis.';

    return newErrors;
  });

  const clearError = (field: string) => {
    if (errors.value[field]) {
      errors.value = { ...errors.value, [field]: '' };
    }
  };

  onMounted(async () => {
    const userId = route.params.id;
    if (!userId || isNaN(Number(userId))) {
      router.push({ name: 'Users' });
      return;
    }
    loading.value = true;
    const fetchedUser = await userStore.getUserById(Number(userId));
    loading.value = false;
    if (fetchedUser) {
      user.value = {
        ...fetchedUser,
        role: fetchedUser.role || '',
        dashboard_preferences: {
          ...user.value.dashboard_preferences,
          ...fetchedUser.dashboard_preferences
        }
      };
    } else {
      router.push({ name: 'Users' });
    }
  });

  const updateUser = async () => {
    const formErrors = validateForm.value;
    if (Object.keys(formErrors).length > 0) {
      errors.value = formErrors;
      return;
    }

    if (!user.value.id || isNaN(Number(user.value.id))) {
      console.error('User ID is required for updating.');
      return;
    }

    loading.value = true;
    error.value = null;
    try {
      const updatedUserData = {
        ...user.value,
        id: Number(user.value.id),
        dashboard_preferences: user.value.dashboard_preferences
      };
      await userStore.updateUser(updatedUserData.id, updatedUserData);
      router.push({ name: 'Users' });
    } catch (err) {
      error.value = 'Erreur lors de la mise à jour de l\'utilisateur.';
      console.error(err);
    } finally {
      loading.value = false;
    }
  };
  </script>

  <style scoped>
  /* Styles spécifiques si nécessaire */
  </style>