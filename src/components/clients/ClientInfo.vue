```vue
<template>
  <div class="card dark:bg-gray-700 dark:text-white">
    <div class="card-header border-b border-gray-200 dark:border-gray-600 pb-2">
      <h3 class="text-lg sm:text-xl font-medium text-gray-900 dark:text-white">Informations</h3>
    </div>
    <div class="card-body p-4 sm:p-6">
      <form v-if="editMode" @submit.prevent="handleUpdate" class="space-y-8">
        <!-- Section Informations Générales -->
        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Informations Générales</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700 dark:text-white">Nom *</label>
              <input
                id="name"
                v-model="editForm.name"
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
                    v-model="editForm.status"
                    value="active"
                    class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                    aria-label="Statut actif"
                  />
                  <span class="text-sm text-gray-700 dark:text-white">Actif</span>
                </label>
                <label class="flex items-center space-x-2">
                  <input
                    type="radio"
                    v-model="editForm.status"
                    value="inactive"
                    class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                    aria-label="Statut inactif"
                  />
                  <span class="text-sm text-gray-700 dark:text-white">Inactif</span>
                </label>
              </div>
              <p v-if="errors.status" id="status-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.status }}</p>
            </div>
          </div>
        </div>

        <!-- Section Coordonnées -->
        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Coordonnées</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700 dark:text-white">Téléphone</label>
              <input
                id="phone"
                v-model="editForm.phone"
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
                v-model="editForm.email"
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
        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Détails du Contrat</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-white">Spontané</label>
              <div class="mt-2 flex space-x-6">
                <label class="flex items-center space-x-2">
                  <input
                    type="radio"
                    v-model="editForm.spontaneous"
                    :value="true"
                    class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                    aria-label="Type client spontané"
                  />
                  <span class="text-sm text-gray-700 dark:text-white">Oui</span>
                </label>
                <label class="flex items-center space-x-2">
                  <input
                    type="radio"
                    v-model="editForm.spontaneous"
                    :value="false"
                    class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                    aria-label="Type client non spontané"
                  />
                  <span class="text-sm text-gray-700 dark:text-white">Non</span>
                </label>
              </div>
              <p v-if="errors.spontaneous" id="spontaneous-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.spontaneous }}</p>
            </div>
            <div v-if="!editForm.spontaneous">
              <label for="hourly_rate" class="block text-sm font-medium text-gray-700 dark:text-white">Taux horaire *</label>
              <input
                id="hourly_rate"
                v-model.number="editForm.hourly_rate"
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
            <div v-if="!editForm.spontaneous">
              <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700 dark:text-white">Heures hebdomadaires *</label>
              <input
                id="weekly_working_hours"
                v-model.number="editForm.weekly_working_hours"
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

            <!-- FDT automatique Oui/Non -->
             <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-white">FDT Automatique</label>
              <div class="mt-2 flex space-x-6">
                <label class="flex items-center space-x-2">
                  <input
                    type="radio"
                    v-model="editForm.auto_timesheet"
                    value="true"
                    class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                    aria-label="Statut actif"
                  />
                  <span class="text-sm text-gray-700 dark:text-white">Oui</span>
                </label>
                <label class="flex items-center space-x-2">
                  <input
                    type="radio"
                    v-model="editForm.auto_timesheet"
                    value="false"
                    class="h-5 w-5 text-primary-600 border-2 border-gray-300 focus:ring-2 focus:ring-primary-500 transition-all duration-200"
                    aria-label="Statut inactif"
                  />
                  <span class="text-sm text-gray-700 dark:text-white">Non</span>
                </label>
              </div>
              <p v-if="errors.auto_timesheet" id="auto_timesheet-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.auto_timesheet }}</p>
            </div>

            <div v-if="!editForm.spontaneous">
              <label for="contract_start_date" class="block text-sm font-medium text-gray-700 dark:text-white">Date début contrat *</label>
              <input
                id="contract_start_date"
                v-model="editForm.contract_start_date"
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
        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Adresse</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="address" class="block text-sm font-medium text-gray-700 dark:text-white">Adresse</label>
              <input
                id="address"
                v-model="editForm.address"
                type="text"
                class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
                :class="{ 'border-red-500': errors.address }"
                aria-label="Adresse du client"
                :aria-describedby="errors.address ? 'address-error' : undefined"
              />
              <p v-if="errors.address" id="address-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.address }}</p>
            </div>
            <div>
              <label for="house_number" class="block text-sm font-medium text-gray-700 dark:text-white">Province/Territoire</label>
              <input
                id="house_number"
                v-model="editForm.house_number"
                type="text"
                class="mt-2 block w-full rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white dark:bg-gray-600 dark:text-white"
                :class="{ 'border-red-500': errors.house_number }"
                aria-label="Province ou territoire"
                :aria-describedby="errors.house_number ? 'house_number-error' : undefined"
              />
              <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Entrez votre province ou territoire</p>
              <p v-if="errors.house_number" id="house_number-error" class="mt-1 text-sm text-red-600 dark:text-red-400">{{ errors.house_number }}</p>
            </div>
            <div>
              <label for="city" class="block text-sm font-medium text-gray-700 dark:text-white">Ville</label>
              <input
                id="city"
                v-model="editForm.city"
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
                v-model="editForm.postal_code"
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
                v-model="editForm.country"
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

        <!-- Boutons d'action -->
        <div class="flex items-center justify-end space-x-4 pt-8">
          <button
            type="button"
            @click="emit('toggle-edit', false)"
            class="btn-secondary px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500"
          >
            Annuler
          </button>
          <button
            type="submit"
            :disabled="loading || !editForm.name || !editForm.email || (!editForm.spontaneous && (!editForm.hourly_rate || !editForm.weekly_working_hours || !editForm.contract_start_date))"
            class="btn-primary px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
            </svg>
            <span>{{ loading ? 'Mise à jour...' : 'Sauvegarder' }}</span>
          </button>
        </div>
      </form>

      <div v-else class="space-y-6">
        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Informations Générales</h2>
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Nom</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.name || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Statut</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                <span v-if="client.status === 'active'">Actif</span>
                <span v-else-if="client.status === 'inactive'">Inactif</span>
                <span v-else class="text-gray-500 dark:text-gray-400">N/A</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Type</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                <span v-if="client.spontaneous">Spontané</span>
                <span v-else>Non spontané</span>
              </dd>
            </div>
          </dl>
        </div>

        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Coordonnées</h2>
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Téléphone</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.phone || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Email</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.email || 'N/A' }}</dd>
            </div>
          </dl>
        </div>

        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Détails du Contrat</h2>
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Taux horaire</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                {{ client.hourly_rate_formatted || (client.hourly_rate !== null && client.hourly_rate !== undefined ? `${client.hourly_rate} ${client.currency || ''}` : 'N/A') }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Heures hebdomadaires</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.weekly_working_hours || 'N/A' }}</dd>
            </div>
             <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">FDT automatique</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                <span v-if="client.auto_timesheet">Oui</span>
                <span v-else>Non</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Date début contrat</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.contract_start_date ? formatDate(client.contract_start_date) : 'N/A' }}</dd>
            </div>
          </dl>
        </div>

        <div class="border-b border-gray-200 dark:border-gray-600 pb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Adresse</h2>
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Adresse</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.address || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Province/Territoire</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.house_number || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Ville</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.city || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Pays</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.country || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">Code postal</dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">{{ client.postal_code || 'N/A' }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { formatDate } from '../../utils/date';
import type { Client } from '../../types/client';
import { useToastStore } from '../../stores/toast';
// import { useClientStore } from '../../stores/clients';

const toastStore = useToastStore();
// const clientStore = useClientStore();

const props = defineProps<{
  client: Client;
  editMode: boolean;
  editForm: Partial<Client>;
}>();

const emit = defineEmits<{
  (e: 'update', value: Partial<Client>): void;
  (e: 'toggle-edit', value: boolean): void;
}>();

const errors = ref<{ [key: string]: string }>({});
const loading = ref(false);

// Stocker les valeurs originales des champs de contrat
const originalContractDetails = ref<{
  hourly_rate?: number | null;
  weekly_working_hours?: number | null;
  contract_start_date?: string | null;
}>({});

// Validation du formulaire
const validateForm = () => {
  errors.value = {};

  if (!props.editForm.name?.trim()) {
    errors.value.name = 'Le nom est requis';
  }

  if (!props.editForm.email?.trim()) {
    errors.value.email = "L'email est requis";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(props.editForm.email)) {
    errors.value.email = "L'email doit être valide";
  }

  if (props.editForm.phone && props.editForm.phone.length > 20) {
    errors.value.phone = 'Le numéro de téléphone ne doit pas dépasser 20 caractères';
  }

  if (props.editForm.address && props.editForm.address.length > 255) {
    errors.value.address = "L'adresse ne doit pas dépasser 255 caractères";
  }

  if (props.editForm.house_number && props.editForm.house_number.length > 50) {
    errors.value.house_number = 'La province/territoire ne doit pas dépasser 50 caractères';
  }

  if (props.editForm.city && props.editForm.city.length > 255) {
    errors.value.city = 'La ville ne doit pas dépasser 255 caractères';
  }

  if (props.editForm.postal_code && props.editForm.postal_code.length > 20) {
    errors.value.postal_code = 'Le code postal ne doit pas dépasser 20 caractères';
  }

  if (props.editForm.country && props.editForm.country.length > 100) {
    errors.value.country = 'Le pays ne doit pas dépasser 100 caractères';
  }

  if (!props.editForm.status || !['active', 'inactive'].includes(props.editForm.status)) {
    errors.value.status = "Le statut doit être 'actif' ou 'inactif'";
  }

  if (typeof props.editForm.spontaneous !== 'boolean') {
    errors.value.spontaneous = 'Le type de client doit être spécifié';
  }

  if (!props.editForm.spontaneous) {
    if (props.editForm.hourly_rate === undefined || props.editForm.hourly_rate === null || props.editForm.hourly_rate < 0 || isNaN(props.editForm.hourly_rate)) {
      errors.value.hourly_rate = 'Le taux horaire est requis et doit être un nombre positif';
    }

    if (props.editForm.weekly_working_hours === undefined || props.editForm.weekly_working_hours === null || props.editForm.weekly_working_hours < 0 || props.editForm.weekly_working_hours > 168) {
      errors.value.weekly_working_hours = 'Les heures hebdomadaires sont requises et doivent être entre 0 et 168';
    }

    if (!props.editForm.contract_start_date || !isValidDate(props.editForm.contract_start_date)) {
      errors.value.contract_start_date = 'La date de début du contrat est requise et doit être valide';
    }
  }

  return Object.keys(errors.value).length === 0;
};

// Vérification de la validité d'une date
const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

// Initialisation du formulaire en mode édition
watch(
  () => props.editMode,
  (newEditMode) => {
    if (newEditMode) {
      Object.assign(props.editForm, {
        id: props.client.id,
        name: props.client.name || '',
        email: props.client.email || '',
        phone: props.client.phone || '',
        address: props.client.address || '',
        house_number: props.client.house_number || '',
        city: props.client.city || '',
        postal_code: props.client.postal_code || '',
        country: props.client.country || '',
        status: props.client.status || 'active',
        spontaneous: props.client.spontaneous ?? false,
        user_id: props.client.user_id,
        hourly_rate: props.client.hourly_rate ?? null,
        weekly_working_hours: props.client.weekly_working_hours ?? null,
        currency: props.client.currency || 'CAD',
        contract_start_date: props.client.contract_start_date ?? null,
      });
      // Sauvegarder les valeurs originales des champs de contrat
      originalContractDetails.value = {
        hourly_rate: props.client.hourly_rate ?? null,
        weekly_working_hours: props.client.weekly_working_hours ?? null,
        contract_start_date: props.client.contract_start_date ?? null,
      };
    }
  },
  { immediate: true }
);

// Gestion des champs conditionnels pour spontaneous
watch(
  () => props.editForm.spontaneous,
  (newSpontaneous) => {
    console.log('editForm.spontaneous mis à jour:', newSpontaneous);
    if (newSpontaneous) {
      // Sauvegarder les valeurs actuelles
      originalContractDetails.value = {
        hourly_rate: props.editForm.hourly_rate,
        weekly_working_hours: props.editForm.weekly_working_hours,
        contract_start_date: props.editForm.contract_start_date,
      };
    } else {
      // Restaurer les valeurs originales
      props.editForm.hourly_rate = originalContractDetails.value.hourly_rate ?? null;
      props.editForm.weekly_working_hours = originalContractDetails.value.weekly_working_hours ?? null;
      props.editForm.contract_start_date = originalContractDetails.value.contract_start_date ?? null;
    }
  },
  { immediate: true }
);

// Gestion de la soumission
const handleUpdate = () => {
  if (!validateForm()) return;

  loading.value = true;
  try {
    const clientData = { ...props.editForm };
    if (clientData.spontaneous) {
      clientData.hourly_rate = null;
      clientData.weekly_working_hours = null;
      clientData.contract_start_date = null;
    }
    emit('update', clientData);
    toastStore.showToast('Client mis à jour avec succès', 'success');
  } catch (error) {
    console.error('Erreur lors de la mise à jour:', error);
    toastStore.showToast('Erreur lors de la mise à jour', 'error');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.card {
  @apply bg-white dark:bg-gray-700 shadow-md rounded-lg border border-gray-200 dark:border-gray-600;
}

.card-header {
  @apply px-4 py-5 sm:px-6;
}

.card-body {
  @apply space-y-6;
}

.btn-primary {
  @apply bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-secondary {
  @apply bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500;
}
</style>
