<template>
    <div class="card">
      <div class="card-header border-b border-gray-200 pb-2">
        <h3 class="text-lg sm:text-xl font-medium text-gray-900">Informations</h3>
      </div>
      <div class="card-body p-4 sm:p-6">
        <form v-if="editMode" @submit.prevent="handleUpdate" class="space-y-8">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">Nom *</label>
              <input
                id="name"
                v-model="editForm.name"
                type="text"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                required
              />
            </div>
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
              <input
                id="email"
                v-model="editForm.email"
                type="email"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                required
              />
            </div>
          </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse</label>
                <input
                    id="address"
                    v-model="editForm.address"
                    type="text"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
                <div>
                <label for="house_number" class="block text-sm font-medium text-gray-700">Numéro de maison</label>
                <input
                    id="house_number"
                    v-model="editForm.house_number"
                    type="text"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                <p class="mt-1 text-sm text-gray-500">Entrez le numéro de maison</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
                <input
                    id="hourly_rate"
                    v-model.number="editForm.hourly_rate"
                    type="number"
                    step="0.01"
                    min="0"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
                <div>
                    <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo</label>
                    <input
                        id="weekly_working_hours"
                        v-model.number="editForm.weekly_working_hours"
                        type="number"
                        min="0"
                        class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                    />
                </div>
            </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label for="contract_start_date" class="block text-sm font-medium text-gray-700">Date début contrat</label>
              <input
                id="contract_start_date"
                v-model="editForm.contract_start_date"
                type="date"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
          </div>

          <!-- Informations de localisation -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label for="city" class="block text-sm font-medium text-gray-700">Ville</label>
              <input
                id="city"
                v-model="editForm.city"
                type="text"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
            <div>
              <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
              <input
                id="country"
                v-model="editForm.country"
                type="text"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
          </div>

          <!-- Informations de localisation -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
              <input
                id="postal_code"
                v-model="editForm.postal_code"
                type="text"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone</label>
              <input
                id="phone"
                v-model="editForm.phone"
                type="tel"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
              <div class="flex items-center space-x-4 mt-2">
                <label class="inline-flex items-center">
                  <input
                    type="radio"
                    class="form-radio text-indigo-600"
                    value="active"
                    v-model="editForm.status"
                  />
                  <span class="ml-2">Actif</span>
                </label>
                <label class="inline-flex items-center">
                  <input
                    type="radio"
                    class="form-radio text-indigo-600"
                    value="inactive"
                    v-model="editForm.status"
                  />
                  <span class="ml-2">Inactif</span>
                </label>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-4 pt-8">
            <button
              type="submit"
              class="btn-primary px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              :disabled="!editForm.name || !editForm.email">
              Sauvegarder
            </button>
          </div>
        </form>

        <div v-else class="space-y-6">

          <dl class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <dt class="text-sm font-medium text-gray-500">Nom</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.name || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Email</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.email || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Adresse</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.address || 'N/Ae' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Numéro de maison</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.house_number || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Ville</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.city || 'N/Ae' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Pays</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.country || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Code postal</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.postal_code || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.phone || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Taux horaire</dt>
              <dd class="mt-1 text-sm text-gray-900">
                {{ client.hourly_rate_formatted || (client.hourly_rate !== null && client.hourly_rate !== undefined ? `${client.hourly_rate} ${client.currency || ''}` : 'N/A') }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Horaires hebdo</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.weekly_working_hours || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Devise</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.currency || 'N/A' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Date début contrat</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.contract_start_date ? formatDate(client.contract_start_date) : 'N/Ae' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Statut</dt>
              <dd class="mt-1 text-sm text-gray-900">
                <span v-if="client.status === 'active'">Actif</span>
                <span v-else-if="client.status === 'inactive'">Inactif</span>
                <span v-else class="text-gray-500">N/A</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Créé le</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(client.created_at) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
</template>

  <script setup lang="ts">
  import { watch } from 'vue';
  import { formatDate } from '../../utils/date';
  import type { Client } from '../../types/client';

  const props = defineProps<{
    client: Client;
    editMode: boolean;
    editForm: Partial<Client>;
  }>();

  const emit = defineEmits<{
    (e: 'update', value: Partial<Client>): void;
    (e: 'toggle-edit', value: boolean): void;
  }>();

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
          user_id: props.client.user_id,
          hourly_rate: props.client.hourly_rate || null,
          weekly_working_hours: props.client.weekly_working_hours || null,
          currency: props.client.currency || '',
          contract_start_date: props.client.contract_start_date || '',
          city: props.client.city || '',
          postal_code: props.client.postal_code || '',
          country: props.client.country || '',
          status: props.client.status || '',
        });
      }
    },
  );

  const handleUpdate = () => {
    if (!props.editForm.name || !props.editForm.email) {
      console.error('Erreur : Les champs Nom et Email sont requis');
      return;
    }
    emit('update', { id: props.client.id, ...props.editForm });
  };
  </script>

  <style scoped>
  .card {
    @apply bg-white shadow-md rounded-lg border border-gray-200;
  }

  .card-header {
    @apply px-4 py-5 sm:px-6;
  }

  .card-body {
    @apply space-y-6;
  }

  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500;
  }

  .btn-secondary {
    @apply bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }
  </style>