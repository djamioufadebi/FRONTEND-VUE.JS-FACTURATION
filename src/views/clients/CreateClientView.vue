
<template>
  <div class="min-h-screen py-3 px-2 sm:px-4 lg:px-4">
    <div class="max-w-6xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 tracking-tight">Nouveau Client</h1>
        <p class="mt-2 text-sm text-gray-600">Ajoutez un nouveau client à votre liste avec tous les détails nécessaires.</p>
      </div>

      <div class="bg-white shadow-2xl rounded-2xl p-4 border border-gray-100">
        <form @submit.prevent="handleSubmit" class="space-y-8">
          <div class="border-b border-gray-200 pb-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Informations Générales</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700">Nom <strong class="text-red-600">*</strong></label>
                <input id="name" v-model="form.name" type="text" 
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.name }" aria-label="Nom du client"
                  :aria-describedby="errors.name ? 'name-error' : undefined" />
                <p v-if="errors.name" id="name-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.name }}</p>
              </div>
              
              <div class="col-span-2 md:col-span-2 lg:col-span-1">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Statut</label>
                  <div class="mt-2 flex space-x-6">
                    <label class="flex items-center space-x-2">
                      <input type="radio" v-model="form.status" value="active"
                        class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                        aria-label="Statut actif" />
                      <span class="text-sm text-gray-700">Actif</span>
                    </label>
                    <label class="flex items-center space-x-2">
                      <input type="radio" v-model="form.status" value="inactive"
                        class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                        aria-label="Statut inactif" />
                      <span class="text-sm text-gray-700">Inactif</span>
                    </label>
                  </div>
                  <p v-if="errors.status" id="status-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.status }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="border-b border-gray-200 pb-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Détails du Contrat</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div class="col-span-2 md:col-span-2 lg:col-span-1">
                <div>
                  <label for="spontaneous" class="block text-sm font-medium text-gray-700">Client récurrent (avec contrat)</label>
                  <div class="mt-2 flex space-x-6">
                    <label class="flex items-center space-x-2">
                      <input type="radio" v-model="form.spontaneous" :value="false"
                        class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                         aria-label="Non (contrat régulier)" />
                      <span class="text-sm text-gray-700">Oui</span>
                    </label>
                    <label class="flex items-center space-x-2">
                      <input type="radio" v-model="form.spontaneous" :value="true"
                        class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                         aria-label="Oui (client spontané/ponctuel)" />
                      <span class="text-sm text-gray-700">Non (client ponctuel)</span>
                    </label>
                  </div>
                  <p v-if="errors.spontaneous" id="spontaneous-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.spontaneous }}</p>
                </div>
              </div>

              <div v-if="!form.spontaneous">
                <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
                <input id="hourly_rate" v-model.number="form.hourly_rate" type="number" step="0.01" min="0"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.hourly_rate }" aria-label="Taux horaire du client"
                  :aria-describedby="errors.hourly_rate ? 'hourly_rate-error' : undefined" />
                <p v-if="errors.hourly_rate" id="hourly_rate-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.hourly_rate }}</p>
              </div>

              <div v-if="!form.spontaneous">
                <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo.</label>
                <input id="weekly_working_hours" v-model.number="form.weekly_working_hours" type="number" min="0" max="168"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.weekly_working_hours }" aria-label="Horaires hebdomadaires"
                  :aria-describedby="errors.weekly_working_hours ? 'weekly_working_hours-error' : undefined" />
                <p v-if="errors.weekly_working_hours" id="weekly_working_hours-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.weekly_working_hours }}</p>
              </div>
              <div v-if="!form.spontaneous">
                <label for="contract_start_date" class="block text-sm font-medium text-gray-700">Début contrat</label>
                <input id="contract_start_date" v-model="form.contract_start_date" type="date"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.contract_start_date }" aria-label="Date de début de contrat"
                  :aria-describedby="errors.contract_start_date ? 'contract_start_date-error' : undefined" />
                <p v-if="errors.contract_start_date" id="contract_start_date-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.contract_start_date }}</p>
              </div>
            </div>
          </div>

          <div class="border-b border-gray-200 pb-4">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Coordonnées</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email <strong class="text-red-600">*</strong></label>
                <input id="email" v-model="form.email" type="email" 
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.email }" aria-label="Email du client"
                  :aria-describedby="errors.email ? 'email-error' : undefined" />
                <p v-if="errors.email" id="email-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.email }}</p>
              </div>
              <div>
                <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone</label>
                <input id="phone" v-model="form.phone" type="tel"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.phone }" aria-label="Téléphone du client"
                  :aria-describedby="errors.phone ? 'phone-error' : undefined" />
                <p v-if="errors.phone" id="phone-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.phone }}</p>
              </div>
              <div v-if="isAdmin">
                <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
                <select id="user_id" v-model="form.user_id"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.user_id }" aria-label="Utilisateur associé au client"
                  :aria-describedby="errors.user_id ? 'user_id-error' : undefined">
                  <option value="">Sélectionner un utilisateur</option>
                  <option v-for="user in users" :key="user.id" :value="user.id">{{ user.name }}</option>
                </select>
                <p v-if="errors.user_id" id="user_id-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.user_id }}</p>
              </div>
            </div>
          </div>

          <div class="border-b border-gray-200 pb-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Adresse</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse (rue)</label>
                <input id="address" v-model="form.address" type="text"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.address }" aria-label="Adresse du client"
                  :aria-describedby="errors.address ? 'address-error' : undefined" />
                <p v-if="errors.address" id="address-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.address }}</p>
              </div>
              <div>
                <label for="house_number" class="block text-sm font-medium text-gray-700">Province/ Territoire</label>
                <input id="house_number" v-model="form.house_number" type="text"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.house_number }" aria-label="Province/ Territoire du client"
                  :aria-describedby="errors.house_number ? 'house_number-error' : undefined" />
                <p v-if="errors.house_number" id="house_number-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.house_number }}</p>
              </div>
              <div>
                <label for="city" class="block text-sm font-medium text-gray-700">Ville</label>
                <input id="city" v-model="form.city" type="text"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.city }" aria-label="Ville du client"
                  :aria-describedby="errors.city ? 'city-error' : undefined" />
                <p v-if="errors.city" id="city-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.city }}</p>
              </div>
              <div>
                <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
                <input id="postal_code" v-model="form.postal_code" type="text"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.postal_code }" aria-label="Code postal du client"
                  :aria-describedby="errors.postal_code ? 'postal_code-error' : undefined" />
                <p v-if="errors.postal_code" id="postal_code-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.postal_code }}</p>
              </div>
              <div>
                <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
                <input id="country" v-model="form.country" type="text"
                  class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
                  :class="{ 'border-red-500': errors.country }" aria-label="Pays du client"
                  :aria-describedby="errors.country ? 'country-error' : undefined" />
                <p v-if="errors.country" id="country-error" class="mt-1 text-sm text-red-600 font-medium">{{ errors.country }}</p>
              </div>
            </div>
          </div>

          <div v-if="clientStore.error" class="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6" aria-live="polite">
            <p class="text-sm text-red-600 font-medium">{{ clientStore.error }}</p>
          </div>

          <div class="flex justify-end space-x-4 pt-6">
            <router-link to="/clients"
              class="inline-flex items-center px-4 py-2 border-2 border-gray-300 shadow-md text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200">
              Annuler
            </router-link>
            <button type="submit" :disabled="loading"
              class="inline-flex items-center px-4 py-2 border-2 border-transparent shadow-md text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200">
              <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                 <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                 <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              <span>{{ loading ? 'Création...' : 'Créer le client' }}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useClientStore } from '../../stores/clients';
import { useAuthStore } from '../../stores/auth';
import { useUserStore } from '../../stores/users';
import type { Client } from '../../stores/clients';
import { useToastStore } from '../../stores/toast';

const toastStore = useToastStore();
const router = useRouter();
const clientStore = useClientStore();
const authStore = useAuthStore();
const userStore = useUserStore();

const form = ref<Partial<Client>>({
  name: '',
  email: '',
  phone: '',
  address: '',
  house_number: 'canada',
  city: '',
  postal_code: '',
  country: '',
  status: 'active',
  additional_address: '',
  spontaneous: false, // Initialisé en booléen
  user_id: undefined,
  hourly_rate: null, // Initialisé à null
  currency: 'CAD',
  contract_start_date: null, // Initialisé à null
  weekly_working_hours: null, // Initialisé à null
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
        .filter(user => user.roles.some(role => typeof role === 'string' ? role === 'owner' : role.id === 'owner'))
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

const validateForm = () => {
  errors.value = {};

  if (!form.value.name?.trim()) errors.value.name = 'Le nom est requis';
  if (!form.value.email?.trim()) {
    errors.value.email = "L'email est requis";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    errors.value.email = "L'email doit être valide";
  }
  

  if (form.value.spontaneous === false) { 
    if (form.value.hourly_rate === null || form.value.hourly_rate === undefined || form.value.hourly_rate < 0) {
       errors.value.hourly_rate = 'Le taux horaire est requis pour un client non spontané et doit être positif.';
    }
    if (form.value.weekly_working_hours === null || form.value.weekly_working_hours === undefined || form.value.weekly_working_hours < 0 || form.value.weekly_working_hours > 168) {
       errors.value.weekly_working_hours = 'Les heures hebdomadaires sont requises pour un client non spontané (0-168).';
    }
     if (!form.value.contract_start_date) {
       errors.value.contract_start_date = 'La date de début de contrat est requise pour un client non spontané.';
    } else if (!isValidDate(form.value.contract_start_date)) {
       errors.value.contract_start_date = 'La date de début du contrat doit être valide.';
    }
  }

  if (isAdmin.value && form.value.user_id === undefined) {
    errors.value.user_id = "L'utilisateur associé est requis pour un admin";
  }

  return Object.keys(errors.value).length === 0;
};

const isValidDate = (dateString: string | null | undefined): boolean => {
   if (!dateString) return false;
   const date = new Date(dateString);
   return !isNaN(date.getTime());
};

const handleSubmit = async () => {
  if (!validateForm()) return;

  loading.value = true;
  try {
    const clientData = { ...form.value };

    if (clientData.spontaneous === true) {
      clientData.hourly_rate = null;
      clientData.weekly_working_hours = null;
      clientData.contract_start_date = null;
    } else {
        clientData.hourly_rate = clientData.hourly_rate ?? 0;
        clientData.weekly_working_hours = clientData.weekly_working_hours ?? 0;
    }

    if (!isAdmin.value) {
      delete clientData.user_id;
    }

    const result = await clientStore.createClient(clientData);
    if (result) {
      toastStore.showToast('Client créé avec succès !', 'success');
      router.push('/clients');
    }
  } catch (err: any) {
    console.error('Erreur lors de la création:', err.response?.data || err);
    if (err.response?.data?.errors) {
       errors.value = Object.keys(err.response.data.errors).reduce((acc, key) => {
         acc[key] = err.response.data.errors[key][0];
         return acc;
       }, {} as Record<string, string>);
    } else {
      toastStore.showToast(err.response?.data?.message || 'Une erreur est survenue lors de la création du client', 'error');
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
  await fetchUsers();
  handleSpontaneousChange(form.value.spontaneous);
});

const handleSpontaneousChange = (isSpontaneous: boolean | undefined) => {
    if (isSpontaneous === true) {
        form.value.hourly_rate = null;
        form.value.weekly_working_hours = null;
        form.value.contract_start_date = null;
    }
};

watch(() => form.value.spontaneous, (newValue) => {
    handleSpontaneousChange(newValue);
});

</script>

<style scoped>
.btn-primary {
  @apply bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md;
}

.btn-secondary {
  @apply bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2 px-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 shadow-md;
}
</style>

