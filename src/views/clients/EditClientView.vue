<template>
  <div class="px-3 sm:px-6 lg:px-4 py-2 bg-white dark:bg-gray-700 dark:text-white">
    <div class="mb-4">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Modifier le Client</h1>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4 dark:bg-gray-700 dark:text-white">
      <!-- Section Informations Générales -->
      <div class="border-b border-gray-200 pb-3 dark:border-gray-600">
        <h2 class="text-lg font-semibold text-gray-900 mb-2 dark:text-white">Informations Générales</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700 dark:text-white">Nom *</label>
            <input
              id="name"
              v-model="form.name"
              type="text"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.name }"
              aria-label="Nom du client"
              :aria-describedby="errors.name ? 'name-error' : undefined"
              required
            />
            <p v-if="errors.name" id="name-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.name }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-white">Statut</label>
            <div class="mt-2 flex space-x-6">
              <label class="flex items-center space-x-2">
                <input
                  type="radio"
                  v-model="form.status"
                  value="active"
                  class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                  aria-label="Statut actif"
                />
                <span class="text-sm text-gray-700 dark:text-white">Actif</span>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  type="radio"
                  v-model="form.status"
                  value="inactive"
                  class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                  aria-label="Statut inactif"
                />
                <span class="text-sm text-gray-700 dark:text-white">Inactif</span>
              </label>
            </div>
            <p v-if="errors.status" id="status-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.status }}</p>
          </div>
          <div v-if="isAdmin">
            <label for="user_id" class="block text-sm font-medium text-gray-700 dark:text-white">Utilisateur associé</label>
            <select
              id="user_id"
              v-model="form.user_id"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.user_id }"
              aria-label="Utilisateur associé au client"
              :aria-describedby="errors.user_id ? 'user_id-error' : undefined"
            >
              <option value="">Sélectionner un utilisateur</option>
              <option v-for="user in users" :key="user.id" :value="user.id">
                {{ user.name }}
              </option>
            </select>
            <p v-if="errors.user_id" id="user_id-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.user_id }}</p>
          </div>
        </div>
      </div>

      <!-- Section Coordonnées -->
      <div class="border-b border-gray-200 pb-3 dark:border-gray-600">
        <h2 class="text-lg font-semibold text-gray-900 mb-2 dark:text-white">Coordonnées</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="phone" class="block text-sm font-medium text-gray-700 dark:text-white">Téléphone</label>
            <input
              id="phone"
              v-model="form.phone"
              type="tel"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.phone }"
              aria-label="Téléphone du client"
              :aria-describedby="errors.phone ? 'phone-error' : undefined"
            />
            <p v-if="errors.phone" id="phone-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.phone }}</p>
          </div>
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 dark:text-white">Email *</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.email }"
              aria-label="Email du client"
              :aria-describedby="errors.email ? 'email-error' : undefined"
              required
            />
            <p v-if="errors.email" id="email-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.email }}</p>
          </div>
        </div>
      </div>

      <!-- Section Détails du Contrat -->
      <div class="border-b border-gray-200 pb-3 dark:border-gray-600">
        <h2 class="text-lg font-semibold text-gray-900 mb-2 dark:text-white">Détails du Contrat</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-white">Type</label>
            <div class="mt-2 flex space-x-6">
              <label class="flex items-center space-x-2">
                <input
                  type="radio"
                  v-model="form.spontaneous"
                  :value="true"
                  class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                  aria-label="Type client spontané"
                />
                <span class="text-sm text-gray-700 dark:text-white">Spontané</span>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  type="radio"
                  v-model="form.spontaneous"
                  :value="false"
                  class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                  aria-label="Type client non spontané"
                />
                <span class="text-sm text-gray-700 dark:text-white">Non spontané</span>
              </label>
            </div>
            <p v-if="errors.spontaneous" id="spontaneous-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.spontaneous }}</p>
          </div>
          <div v-if="!form.spontaneous">
            <label for="hourly_rate" class="block text-sm font-medium text-gray-700 dark:text-white">Taux horaire *</label>
            <input
              id="hourly_rate"
              v-model.number="form.hourly_rate"
              type="number"
              step="0.01"
              min="0"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.hourly_rate }"
              aria-label="Taux horaire du client"
              :aria-describedby="errors.hourly_rate ? 'hourly_rate-error' : undefined"
              required
            />
            <p v-if="errors.hourly_rate" id="hourly_rate-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.hourly_rate }}</p>
          </div>
          <div v-if="!form.spontaneous">
            <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700 dark:text-white">Heures hebdomadaires *</label>
            <input
              id="weekly_working_hours"
              v-model.number="form.weekly_working_hours"
              type="number"
              min="0"
              max="168"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.weekly_working_hours }"
              aria-label="Horaires hebdomadaires"
              :aria-describedby="errors.weekly_working_hours ? 'weekly_working_hours-error' : undefined"
              required
            />
            <p v-if="errors.weekly_working_hours" id="weekly_working_hours-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.weekly_working_hours }}</p>
          </div>
          <div v-if="!form.spontaneous">
            <label for="contract_start_date" class="block text-sm font-medium text-gray-700 dark:text-white">Date début contrat *</label>
            <input
              id="contract_start_date"
              v-model="form.contract_start_date"
              type="date"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.contract_start_date }"
              aria-label="Date de début de contrat"
              :aria-describedby="errors.contract_start_date ? 'contract_start_date-error' : undefined"
              required
            />
            <p v-if="errors.contract_start_date" id="contract_start_date-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.contract_start_date }}</p>
          </div>
        </div>
      </div>

      <!-- Section Adresse -->
      <div class="border-b border-gray-200 pb-3 dark:border-gray-600">
        <h2 class="text-lg font-semibold text-gray-900 mb-2 dark:text-white">Adresse</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="address" class="block text-sm font-medium text-gray-700 dark:text-white">Adresse</label>
            <input
              id="address"
              v-model="form.address"
              type="text"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.address }"
              aria-label="Adresse du client"
              :aria-describedby="errors.address ? 'address-error' : undefined"
            />
            <p v-if="errors.address" id="address-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.address }}</p>
          </div>
          <div>
            <label for="house_number" class="block text-sm font-medium text-gray-700 dark:text-white">Numéro de maison</label>
            <input
              id="house_number"
              v-model="form.house_number"
              type="text"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.house_number }"
              aria-label="Numéro de maison"
              :aria-describedby="errors.house_number ? 'house_number-error' : undefined"
            />
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Entrez le numéro de maison ou complément d'adresse</p>
            <p v-if="errors.house_number" id="house_number-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.house_number }}</p>
          </div>
          <div>
            <label for="city" class="block text-sm font-medium text-gray-700 dark:text-white">Ville</label>
            <input
              id="city"
              v-model="form.city"
              type="text"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.city }"
              aria-label="Ville du client"
              :aria-describedby="errors.city ? 'city-error' : undefined"
            />
            <p v-if="errors.city" id="city-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.city }}</p>
          </div>
          <div>
            <label for="postal_code" class="block text-sm font-medium text-gray-700 dark:text-white">Code postal</label>
            <input
              id="postal_code"
              v-model="form.postal_code"
              type="text"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.postal_code }"
              aria-label="Code postal du client"
              :aria-describedby="errors.postal_code ? 'postal_code-error' : undefined"
            />
            <p v-if="errors.postal_code" id="postal_code-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.postal_code }}</p>
          </div>
          <div>
            <label for="country" class="block text-sm font-medium text-gray-700 dark:text-white">Pays</label>
            <input
              id="country"
              v-model="form.country"
              type="text"
              class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
              :class="{ 'border-red-500': errors.country }"
              aria-label="Pays du client"
              :aria-describedby="errors.country ? 'country-error' : undefined"
            />
            <p v-if="errors.country" id="country-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.country }}</p>
          </div>
        </div>
      </div>

      <!-- Message d'erreur global -->
      <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 dark:bg-red-900 dark:border-red-700" aria-live="polite">
        <p class="text-sm text-red-600 dark:text-red-400">{{ clientStore.error }}</p>
      </div>

      <!-- Boutons d'action -->
      <div class="flex items-center justify-end space-x-4 pt-4">
        <router-link
          to="/clients"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500"
        >
          Annuler
        </router-link>
        <button
          type="submit"
          :disabled="loading || !form.name || !form.email || (!form.spontaneous && (form.hourly_rate === null || form.weekly_working_hours === null || form.contract_start_date === null))"
          class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg v-if="loading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          <span>{{ loading ? 'Mise à jour...' : 'Sauvegarder' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useClientStore } from '../../stores/clients';
import { useAuthStore } from '../../stores/auth';
import { useUserStore } from '../../stores/users';
import { useToastStore } from '../../stores/toast';
import type { Client } from '../../types/client';

// Initialisation des stores et router
const router = useRouter();
const route = useRoute();
const clientStore = useClientStore();
const authStore = useAuthStore();
const userStore = useUserStore();
const toastStore = useToastStore();

// État du formulaire
const form = ref<Partial<Client>>({
  name: '',
  email: '',
  phone: '',
  address: '',
  house_number: '',
  city: '',
  postal_code: '',
  country: '',
  status: 'active',
  spontaneous: false,
  user_id: undefined,
  hourly_rate: null,
  currency: 'CAD',
  contract_start_date: null,
  weekly_working_hours: null,
});

// Stocker les valeurs originales des champs de contrat
const originalContractDetails = ref<{
  hourly_rate: number | null;
  weekly_working_hours: number | null;
  contract_start_date: string | null;
}>({
  hourly_rate: null,
  weekly_working_hours: null,
  contract_start_date: null,
});

// Gestion des erreurs et état de chargement
const errors = ref<{ [key: string]: string }>({});
const users = ref<{ id: number; name: string }[]>([]);
const loading = ref(false);

// Vérification si l'utilisateur est admin
const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false;
  return authStore.getUserRoles.includes('admin');
});

// Récupération des utilisateurs (pour admins)
const fetchUsers = async () => {
  if (!isAdmin.value) return;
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
};

// Récupération des données du client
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
      console.log('Client chargé:', client);
      form.value = {
        ...client,
        status: client.status ?? 'active',
        spontaneous: client.spontaneous ?? false,
        currency: client.currency ?? 'CAD',
        hourly_rate: client.hourly_rate ?? null,
        weekly_working_hours: client.weekly_working_hours ?? null,
        contract_start_date: client.contract_start_date ?? null,
      };
      // Sauvegarder les valeurs originales des champs de contrat
      originalContractDetails.value = {
        hourly_rate: client.hourly_rate ?? null,
        weekly_working_hours: client.weekly_working_hours ?? null,
        contract_start_date: client.contract_start_date ?? null,
      };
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

// Validation du formulaire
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
  if (form.value.address && form.value.address.length > 255) {
    errors.value.address = "L'adresse ne doit pas dépasser 255 caractères";
  }
  if (form.value.house_number && form.value.house_number.length > 50) {
    errors.value.house_number = 'Le numéro de maison ne doit pas dépasser 50 caractères';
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
  if (!form.value.status || !['active', 'inactive'].includes(form.value.status)) {
    errors.value.status = "Le statut doit être 'actif' ou 'inactif'";
  }
  if (typeof form.value.spontaneous !== 'boolean') {
    errors.value.spontaneous = 'Le type de client doit être spécifié';
  }
  if (!form.value.spontaneous) {
    if (form.value.hourly_rate === null ) {
      errors.value.hourly_rate = 'Le taux horaire est requis et doit être un nombre positif';
    }
    if (form.value.weekly_working_hours === null ) {
      errors.value.weekly_working_hours = 'Les heures hebdomadaires sont requises et doivent être entre 0 et 168';
    }
    if (form.value.contract_start_date === null ) {
      errors.value.contract_start_date = 'La date de début du contrat est requise et doit être valide';
    }
  }
  if (isAdmin.value && form.value.user_id === undefined) {
    errors.value.user_id = "L'utilisateur associé est requis pour un admin";
  }
  return Object.keys(errors.value).length === 0;
};

// Vérification de la validité d'une date
const isValidDate = (dateString: string | null): boolean => {
  if (!dateString) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

// Gestion de la soumission du formulaire
const handleSubmit = async () => {
  if (!validateForm()) return;
  loading.value = true;
  try {
    const clientData = { ...form.value };
    if (!isAdmin.value) {
      delete clientData.user_id;
    }
    if (clientData.spontaneous) {
      clientData.hourly_rate = null;
      clientData.weekly_working_hours = null;
      clientData.contract_start_date = null;
    }
    const clientId = Number(route.params.id);
    const result = await clientStore.updateClient(clientId, clientData);
    if (result) {
      toastStore.showToast('Client mis à jour avec succès', 'success');
      router.push('/clients');
      await clientStore.fetchClients();
    }
  } catch (err: any) {
    console.error('Erreur lors de la mise à jour:', err);
    if (err.response?.data?.errors) {
      errors.value = Object.keys(err.response.data.errors).reduce((acc, key) => {
        acc[key] = err.response.data.errors[key][0];
        return acc;
      }, {} as Record<string, string>);
    } else {
      toastStore.showToast(err.response?.data?.message || 'Une erreur est survenue lors de la mise à jour du client', 'error');
    }
  } finally {
    loading.value = false;
  }
};

// Surveillance de form.spontaneous pour gérer les champs de contrat
watch(
  () => form.value.spontaneous,
  (newSpontaneous) => {
    console.log('form.spontaneous mis à jour:', newSpontaneous);
    if (newSpontaneous) {
      // Sauvegarder les valeurs actuelles
      originalContractDetails.value = {
        hourly_rate: form.value.hourly_rate ?? null,
        weekly_working_hours: form.value.weekly_working_hours ?? null,
        contract_start_date: form.value.contract_start_date ?? null,
      };
      // Définir les champs à null pour l'affichage
      form.value.hourly_rate = null;
      form.value.weekly_working_hours = null;
      form.value.contract_start_date = null;
    } else {
      // Restaurer les valeurs originales
      form.value.hourly_rate = originalContractDetails.value.hourly_rate ?? null;
      form.value.weekly_working_hours = originalContractDetails.value.weekly_working_hours ?? null;
      form.value.contract_start_date = originalContractDetails.value.contract_start_date ?? null;
    }
  },
  { immediate: true }
);

// Surveillance de form.status pour débogage
watch(
  () => form.value.status,
  (newStatus) => {
    console.log('form.status mis à jour:', newStatus);
  },
  { immediate: true }
);

// Initialisation au montage du composant
onMounted(async () => {
  if (!authStore.isInitialized) {
    const success = await authStore.initialize();
    if (!success) {
      router.push('/login');
      return;
    }
  }
  await Promise.all([fetchUsers(), fetchClient()]);
});
</script>
