<template>
    <div class="px-3 sm:px-6 lg:px-8 py-4">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Modifier le Client</h1>
        <p class="text-gray-600 mt-1">Mettez à jour les informations du client</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6 bg-white shadow-md rounded-lg p-6 border border-gray-200">
        <div class="card">
          <div class="card-header border-b border-gray-200 pb-3">
            <h3 class="text-lg font-medium text-gray-900">Informations du client</h3>
          </div>

          <div class="card-body space-y-6 pt-4">
            <!-- Utilisateur associé (admin uniquement) -->
            <div v-if="isAdmin">
              <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
              <select
                id="user_id"
                v-model="form.user_id"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.user_id }"
                aria-label="Utilisateur associé au client"
                :aria-describedby="errors.user_id ? 'user_id-error' : undefined"
              >
                <option value="">Sélectionner un utilisateur</option>
                <option v-for="user in users" :key="user.id" :value="user.id">
                  {{ user.name }}
                </option>
              </select>
              <p v-if="errors.user_id" id="user_id-error" class="mt-1 text-sm text-red-600">{{ errors.user_id }}</p>
            </div>

            <!-- Nom et Email -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700">Nom du client *</label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  required
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.name }"
                  aria-label="Nom du client"
                  :aria-describedby="errors.name ? 'name-error' : undefined"
                />
                <p v-if="errors.name" id="name-error" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
              </div>
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.email }"
                  aria-label="Email du client"
                  :aria-describedby="errors.email ? 'email-error' : undefined"
                />
                <p v-if="errors.email" id="email-error" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
              </div>
            </div>

            <!-- Téléphone et Adresse -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone</label>
                <input
                  id="phone"
                  v-model="form.phone"
                  type="tel"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.phone }"
                  aria-label="Téléphone du client"
                  :aria-describedby="errors.phone ? 'phone-error' : undefined"
                />
                <p v-if="errors.phone" id="phone-error" class="mt-1 text-sm text-red-600">{{ errors.phone }}</p>
              </div>
              <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse</label>
                <input
                  id="address"
                  v-model="form.address"
                  type="text"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.address }"
                  aria-label="Adresse du client"
                  :aria-describedby="errors.address ? 'address-error' : undefined"
                />
                <p v-if="errors.address" id="address-error" class="mt-1 text-sm text-red-600">{{ errors.address }}</p>
              </div>
            </div>

            <!-- Taux horaire & Devise -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
                <input
                  id="hourly_rate"
                  v-model.number="form.hourly_rate"
                  type="number"
                  step="0.01"
                  min="0"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.hourly_rate }"
                  aria-label="Taux horaire du client"
                  :aria-describedby="errors.hourly_rate ? 'hourly_rate-error' : undefined"
                />
                <p v-if="errors.hourly_rate" id="hourly_rate-error" class="mt-1 text-sm text-red-600">{{ errors.hourly_rate }}</p>
              </div>
              <div>
                <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
                <select
                  id="currency"
                  v-model="form.currency"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.currency }"
                  aria-label="Devise du client (ex: EUR, CAD, XOF)"
                  :aria-describedby="errors.currency ? 'currency-error' : undefined"
                >
                  <option value="">Sélectionner une devise</option>
                  <option value="EUR">EUR</option>
                  <option value="CAD">CAD</option>
                  <option value="XOF">XOF</option>
                </select>
                <p class="text-xs text-gray-500 mt-1">Sélectionner la devise (EUR, CAD, XOF...)</p>
                <p v-if="errors.currency" id="currency-error" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
              </div>
            </div>

            <!-- Heures hebdomadaires et Date de contrat -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Horaires hebdomadaires</label>
                <input
                  id="weekly_working_hours"
                  v-model.number="form.weekly_working_hours"
                  type="number"
                  min="0"
                  max="168"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.weekly_working_hours }"
                  aria-label="Horaires hebdomadaires"
                  :aria-describedby="errors.weekly_working_hours ? 'weekly_working_hours-error' : undefined"
                />
                <p v-if="errors.weekly_working_hours" id="weekly_working_hours-error" class="mt-1 text-sm text-red-600">{{ errors.weekly_working_hours }}</p>
              </div>
              <div>
                <label for="contract_start_date" class="block text-sm font-medium text-gray-700">Date début de contrat</label>
                <input
                  id="contract_start_date"
                  v-model="form.contract_start_date"
                  type="date"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.contract_start_date }"
                  aria-label="Date de début de contrat"
                  :aria-describedby="errors.contract_start_date ? 'contract_start_date-error' : undefined"
                />
                <p v-if="errors.contract_start_date" id="contract_start_date-error" class="mt-1 text-sm text-red-600">{{ errors.contract_start_date }}</p>
              </div>
            </div>

            <!-- Code postal, Ville et Pays -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
                <input
                  id="postal_code"
                  v-model="form.postal_code"
                  type="text"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.postal_code }"
                  aria-label="Code postal du client"
                  :aria-describedby="errors.postal_code ? 'postal_code-error' : undefined"
                />
                <p v-if="errors.postal_code" id="postal_code-error" class="mt-1 text-sm text-red-600">{{ errors.postal_code }}</p>
              </div>
              <div>
                <label for="city" class="block text-sm font-medium text-gray-700">Ville</label>
                <input
                  id="city"
                  v-model="form.city"
                  type="text"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.city }"
                  aria-label="Ville du client"
                  :aria-describedby="errors.city ? 'city-error' : undefined"
                />
                <p v-if="errors.city" id="city-error" class="mt-1 text-sm text-red-600">{{ errors.city }}</p>
              </div>
            </div>

            <!-- Pays et Statut -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
                <input
                  id="country"
                  v-model="form.country"
                  type="text"
                  class="mt-1 form-input w-full"
                  :class="{ 'border-red-500': errors.country }"
                  aria-label="Pays du client"
                  :aria-describedby="errors.country ? 'country-error' : undefined"
                />
                <p v-if="errors.country" id="country-error" class="mt-1 text-sm text-red-600">{{ errors.country }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Statut</label>
                <div class="flex space-x-6">
                  <label class="flex items-center space-x-2">
                    <input
                      type="radio"
                      v-model="form.status"
                      value="active"
                      class="form-radio"
                      :checked="form.status === 'active'"
                      aria-label="Statut actif"
                    />
                    <span>Actif</span>
                  </label>
                  <label class="flex items-center space-x-2">
                    <input
                      type="radio"
                      v-model="form.status"
                      value="inactive"
                      class="form-radio"
                      aria-label="Statut inactif"
                    />
                    <span>Inactif</span>
                  </label>
                </div>
                <p v-if="errors.status" id="status-error" class="mt-1 text-sm text-red-600">{{ errors.status }}</p>
              </div>
            </div>

            <!-- Erreurs globales -->
            <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4" aria-live="polite">
              <p class="text-sm text-red-600">{{ clientStore.error }}</p>
            </div>

            <!-- Boutons -->
            <div class="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4 p-3">
              <router-link to="/clients" class="btn-secondary px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg w-full sm:w-auto text-center">
                Annuler
              </router-link>
              <button
                type="submit"
                :disabled="loading"
                class="btn-primary px-4 py-2 text-white rounded-lg w-full sm:w-auto text-center flex items-center justify-center"
                :class="{ 'opacity-50 cursor-not-allowed': loading }"
              >
                <svg v-if="loading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span>{{ loading ? 'Mise à jour...' : 'Mettre à jour le client' }}</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue';
  import { useRouter, useRoute } from 'vue-router';
  import { useClientStore } from '../../stores/clients';
  import { useAuthStore } from '../../stores/auth';
  import { useUserStore } from '../../stores/users';
  import type { Client } from '../../stores/clients';
  import { useToastStore } from '../../stores/toast';

  const router = useRouter();
  const route = useRoute();
  const clientStore = useClientStore();
  const authStore = useAuthStore();
  const userStore = useUserStore();
  const toastStore = useToastStore();

  const form = ref<Partial<Client>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    country: '',
    status: 'active',
    user_id: undefined,
    hourly_rate: undefined,
    currency: '',
    contract_start_date: '',
    weekly_working_hours: undefined,
  });

  const errors = ref<{ [key: string]: string }>({});
  const users = ref<{ id: number; name: string }[]>([]);
  const loading = ref(false);

  const isAdmin = computed(() => {
    if (!authStore.isInitialized) return false;
    return authStore.getUserRoles.includes('admin');
  });

  const fetchUsers = async () => {
    if (isAdmin.value) {
      try {
        await userStore.fetchUsers();
        users.value = userStore.users
          .filter(user => user.roles.includes('owner'))
          .map(user => ({
            id: user.id,
            name: `${user.first_name} ${user.last_name || ''}`.trim(),
          }));
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        toastStore.showToast('Erreur lors de la récupération des utilisateurs', 'error');
      }
    }
  };

  const fetchClient = async () => {
    const clientId = Number(route.params.id);
    if (isNaN(clientId)) {
      toastStore.showToast('ID de client invalide', 'error');
      router.push('/clients');
      return;
    }

    try {
      const client = await clientStore.fetchClient(clientId);
      if (client) {
        form.value = { ...client };
      } else {
        toastStore.showToast('Client non trouvé', 'error');
        router.push('/clients');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du client:', error);
      toastStore.showToast('Erreur lors de la récupération du client', 'error');
      router.push('/clients');
    }
  };

  const validateForm = () => {
    errors.value = {};

    if (!form.value.name?.trim()) {
      errors.value.name = 'Le nom est requis';
    }

    if (!form.value.email?.trim()) {
      errors.value.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
      errors.value.email = "L'email doit être valide";
    }

    if (form.value.phone && form.value.phone.length > 20) {
      errors.value.phone = 'Le numéro de téléphone ne doit pas dépasser 20 caractères';
    }

    if (form.value.hourly_rate !== undefined && (form.value.hourly_rate < 0 || isNaN(form.value.hourly_rate))) {
      errors.value.hourly_rate = 'Le taux horaire doit être un nombre positif';
    }

    if (form.value.currency && form.value.currency.length > 10) {
      errors.value.currency = 'La devise ne doit pas dépasser 10 caractères';
    }

    if (form.value.city && form.value.city.length > 255) {
      errors.value.city = 'La ville ne doit pas dépasser 255 caractères';
    }

    if (form.value.postal_code && form.value.postal_code.length > 20) {
      errors.value.postal_code = 'Le code postal ne doit pas dépasser 20 caractères';
    }

    if (form.value.country && form.value.country.length > 100) {
      errors.value.country = 'Le pays ne doit pas dépasser 100 caractères';
    }

    if (form.value.status && !['active', 'inactive'].includes(form.value.status)) {
      errors.value.status = "Le statut doit être 'active' ou 'inactive'";
    }

    if (form.value.weekly_working_hours !== undefined && (form.value.weekly_working_hours < 0 || form.value.weekly_working_hours > 168)) {
      errors.value.weekly_working_hours = 'Les heures hebdomadaires doivent être entre 0 et 168';
    }

    if (form.value.contract_start_date && !isValidDate(form.value.contract_start_date)) {
      errors.value.contract_start_date = 'La date de début du contrat doit être valide';
    }

    if (isAdmin.value && form.value.user_id === undefined) {
      errors.value.user_id = "L'utilisateur associé est requis pour un admin";
    }

    return Object.keys(errors.value).length === 0;
  };

  const isValidDate = (dateString: string): boolean => {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    loading.value = true;
    try {
      // Exclure user_id pour les non-admins
      const clientData = { ...form.value };
      if (!isAdmin.value) {
        delete clientData.user_id;
      }

      const clientId = Number(route.params.id);
      const result = await clientStore.updateClient(clientId, clientData);
      if (result) {
        toastStore.showToast('Client mis à jour avec succès !', 'success');
        router.push('/clients');
        await clientStore.fetchClients();
      }
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour:', err.response?.data || err);
      if (err.response?.data?.errors) {
        errors.value = err.response.data.errors;
      } else {
        toastStore.showToast(err.response?.data?.message || 'Une erreur est survenue lors de la mise à jour du client', 'error');
      }
    } finally {
      loading.value = false;
    }
  };

  onMounted(async () => {
    if (!authStore.isInitialized) {
      const success = await authStore.initialize();
      if (!success) {
        toastStore.showToast('Échec de l\'initialisation de l\'authentification', 'error');
        router.push('/login');
      }
    }
    await Promise.all([fetchUsers(), fetchClient()]);
  });
  </script>

  <style scoped>
  .card {
    @apply bg-white shadow rounded-lg;
  }
  .card-header {
    @apply px-6 py-4 border-b border-gray-200;
  }
  .card-body {
    @apply p-6;
  }
  .form-input {
    @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
  }
  .form-radio {
    @apply h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300;
  }
  .btn-primary {
    @apply inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed;
  }
  .btn-secondary {
    @apply inline-flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }
  </style>