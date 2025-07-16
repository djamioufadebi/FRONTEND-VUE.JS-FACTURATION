<template>
    <div v-if="loading" class="card-body">
      <div class="flex items-center justify-center py-4">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600">Chargement...</span>
      </div>
    </div>

    <div v-else-if="filteredClients.length === 0" class="card-body">
      <div class="text-center py-8">
        <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-lg text-gray-900">Aucun client trouvé</p>
        <p class="text-gray-500">Ajoutez un client. Erreur: {{ error || 'Aucune erreur spécifique' }}</p>
        <router-link to="/clients/create" class="mt-4 btn-primary">
          Ajouter un client
        </router-link>
      </div>
    </div>

    <div v-else class="card-body overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
              Nom
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
              Contact
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
              Adresse
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
              Taux Horaire
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
              Créé le
            </th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="client in filteredClients" :key="client.id" class="hover:bg-gray-50 transition-colors duration-200">
            <td class="px-4 py-4 whitespace-nowrap sm:table-cell hidden">
              <div class="flex items-center">
                <div class="h-10 w-10 bg-primary-500 rounded-full flex items-center justify-center">
                  <span class="text-white font-medium">{{ client.name ? client.name.charAt(0) : '?' }}</span>
                </div>
                <div class="ml-4">
                    <router-link :to="`/clients/${client.id}/show`"
                            class="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                    {{ client.name }}
                        </router-link>
                  <!-- <div class="text-sm font-medium text-gray-900">{{ client.name || '' }}</div> -->
                </div>
              </div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap sm:table-cell hidden">
              <div class="text-sm text-gray-900">{{ client.email || '' }}</div>
              <div class="text-sm text-gray-500">{{ client.phone || '' }}</div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap sm:table-cell hidden">
              <div class="text-sm text-gray-900">{{ client.address || '' }}</div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap md:table-cell hidden">
                <div class="text-sm text-gray-500">{{ client.hourly_rate ? `${client.hourly_rate}` : 'N/A' }}
                    {{ client.currency ? `${client.currency}` : '' }}
                </div>
            </td>
            <td class="px-4 py-4 whitespace-nowrap md:table-cell hidden">
              <div class="text-sm text-gray-500">{{ formatDate(client.created_at) }}</div>
            </td>

            <td class="px-6 py-4 whitespace-nowrap text-right">

              <DropdownButton button-text="Actions" :items="[
                  { label: 'Voir', type: 'router-link', to: `/clients/${client.id}/show`, colorClass: 'text-primary-600' },
                  { label: 'Modifier', type: 'router-link', to: `/clients/${client.id}/edit`, colorClass: 'text-yellow-600' },
                  { label: 'Supprimer', action: () => client && $emit('delete', client), colorClass: 'text-red-600' }
                ]" />
            </td>


          </tr>
        </tbody>
      </table>
    </div>
  </template>

  <script setup lang="ts">
  import { UsersIcon } from '@heroicons/vue/24/outline';
  import { formatDate } from '../../utils/date';
  import type { Client } from '../../stores/clients';
  import DropdownButton from '../../components/ui/DropdownButton.vue';

  defineProps<{
    filteredClients: Client[];
    loading: boolean;
    error: string | null;
  }>();

  defineEmits(['delete']);
  </script>

  <style scoped>
  .card {
    @apply bg-white shadow rounded-lg;
  }
  .card-body {
    @apply p-6;
  }
  </style>