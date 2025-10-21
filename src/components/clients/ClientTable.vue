<template>
  <div v-if="loading" class="card-body flex items-center justify-center py-2 mb-8">
    <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
    <span class="ml-1 text-[10px] text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="filteredClients.length === 0" class="card-body text-center py-3 dark:text-white dark:bg-gray-500">
    <UsersIcon class="mx-auto h-6 w-6 text-gray-400" />
    <p class="mt-1 text-[12px] text-gray-900">Aucun client trouvé</p>
    <p class="text-[10px] text-gray-500">Ajoutez un client. Erreur: {{ error || 'Aucune erreur spécifique' }}</p>
    <router-link to="/clients/create" class="mt-1 btn-primary text-[10px] px-2 py-1">
      Ajouter un client
    </router-link>
  </div>

  <div v-else class="card-body dark:text-white dark:bg-gray-500">
    <table class="min-w-full divide-y divide-gray-100 bg-white rounded-lg shadow-sm dark:text-white dark:hover:text-gray-300 dark:bg-gray-500">
      <thead class="bg-gray-50">
        <tr>
            <th class="px-1 py-1 text-left text-[12px] font-sm text-blue-500 uppercase tracking-wide hidden sm:table-cell">
            Nom
            </th>
            <th class="px-1 py-1 text-left text-[12px] font-sm text-blue-500 uppercase tracking-wide hidden sm:table-cell">
            Contact
            </th>
            <th class="px-1 py-1 text-left text-[12px] font-sm text-blue-500 uppercase tracking-wide hidden md:table-cell">
            Adresse
            </th>
            <th class="px-1 py-1 text-left text-[12px] font-sm text-blue-500 uppercase tracking-wide hidden lg:table-cell">
            Taux Horaire
            </th>
            <th class="px-1 py-1 text-left text-[12px] font-sm text-blue-500 uppercase tracking-wide hidden lg:table-cell">
            H/hebdo
            </th>
            <th class="px-1 py-1 text-left text-[12px] font-sm text-blue-500 uppercase tracking-wide hidden lg:table-cell">
             FDT Auto
            </th>
            <th class="px-1 py-1 text-right text-[12px] font-sm text-blue-500 uppercase tracking-wide">
            Actions
            </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100 dark:text-white dark:hover:text-gray-300 dark:bg-gray-500 ">
        <tr
          v-for="client in filteredClients"
          :key="client.id"
          class="hover:bg-gray-50 transition-colors duration-200 cursor-pointer group"
        >
          <td class="px-1 py-1 whitespace-nowrap sm:table-cell hidden">
            <div class="flex items-center space-x-1">
              <div class="h-6 w-6 bg-primary-500 rounded-full flex items-center justify-center">
                <span class="text-white text-[10px] font-medium">{{ client.name ? client.name.charAt(0) : '?' }}</span>
              </div>
              <div>
                <router-link
                  :to="`/clients/${client.id}/show`"
                  class="text-blue-600 text-[12px] hover:text-blue-800 hover:underline transition-colors"
                >
                  {{ client.name }}
                </router-link>
              </div>
            </div>
          </td>
          <td class="px-1 py-1 whitespace-nowrap sm:table-cell hidden dark:text-white">
            <div class="text-[12px] text-gray-900">{{ client.email || 'N/A' }}</div>
            <div class="text-[10px] text-gray-500">{{ client.phone || 'N/A' }}</div>
          </td>
          <td class="px-1 py-1 whitespace-nowrap md:table-cell hidden">
            <div class="text-[12px] text-gray-900 truncate max-w-[80px]">{{ client.address || 'N/A' }}</div>
          </td>
          <td class="px-1 py-1 whitespace-nowrap lg:table-cell hidden">
            <div class="text-[12px] text-gray-500 text-right">
              {{ client.hourly_rate ? `${client.hourly_rate} ${client.currency || ''}` : 'N/A' }}
            </div>
          </td>
          <td class="px-1 py-1 whitespace-nowrap lg:table-cell hidden">
            <div class="text-[12px] text-gray-500 text-right">{{ client.weekly_working_hours}}</div>
          </td>
          <td class="td hidden lg:table-cell text-center">
            
            <div v-if="!client.spontaneous">
             <ToggleSwitch 
                :model-value="client.auto_timesheet" 
                @update:model-value="toggleAutoTimesheet(client)"
             />
            </div>
            <div v-else>
              <span class="text-[12px] text-gray-500 text-right">--</span>
            </div>
          </td>
          <td class="px-1 py-1 whitespace-nowrap text-right">
            <DropdownButton
              button-text="Actions"
              :items="[
                { label: 'Voir', type: 'router-link', to: `/clients/${client.id}/show`, colorClass: 'text-primary-600 hover:text-primary-800' },
                { label: 'Modifier', type: 'router-link', to: `/clients/${client.id}/edit`, colorClass: 'text-yellow-600 hover:text-yellow-800' },
                { label: 'Supprimer', action: () => client && $emit('delete', client), colorClass: 'text-red-600 hover:text-red-800' }
              ]"
              class="text-[10px] px-1 py-0.5 bg-gray-100 rounded"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { UsersIcon } from '@heroicons/vue/24/outline';
import type { Client } from '../../stores/clients';
import DropdownButton from '../../components/ui/DropdownButton.vue';
import ToggleSwitch from '../../components/ui/ToggleSwitch.vue';
import { useClientStore } from '../../stores/clients';
import { useToastStore } from '../../stores/toast';
defineProps<{
  filteredClients: Client[];
  loading: boolean;
  error: string | null;
}>();

const toastStore = useToastStore();
const clientStore = useClientStore();

//personnaliser le message de toast, en fonction de la valeur de auto_timesheet
const toggleAutoTimesheet = (client: Client) => {
  clientStore.toggleAutomaticTimesheet(client.id, client.auto_timesheet);
  toastStore.showToast(client.auto_timesheet ? 'Feuille de temps automatique activée' : 'Feuille de temps automatique desactivée');
};

defineEmits(['delete']);
</script>

<style scoped>
.card {
  @apply bg-white shadow-md rounded-lg overflow-hidden;
}
.card-body {
  @apply p-2;
}
table {
  @apply border-collapse;
}
th,
td {
  @apply align-middle;
}
tr:hover .dropdown-button {
  @apply opacity-100 scale-100;
}
.dropdown-button {
  @apply opacity-0 group-hover:opacity-100 transition-all duration-200 transform scale-95 group-hover:scale-100 text-[10px] px-1 py-0.5 bg-gray-100 rounded;
}
@media (max-width: 640px) {
  .card-body {
    @apply p-1;
  }
  table {
    @apply w-full;
  }
  thead {
    @apply hidden;
  }
  tbody tr {
    @apply block mb-1 p-1 bg-white shadow-sm rounded;
  }
  tbody td {
    @apply block w-full p-0.5 text-[12px];
  }
  tbody td::before {
    content: attr(data-label);
    @apply font-medium text-blue-500 mr-1 text-[10px];
  }
  tbody td:nth-child(1)::before { content: 'Nom'; }
  tbody td:nth-child(2)::before { content: 'Contact'; }
  tbody td:nth-child(3)::before { content: 'Adresse'; }
  tbody td:nth-child(4)::before { content: 'Taux Horaire'; }
  tbody td:nth-child(5)::before { content: 'Créé le'; }
  tbody td:nth-child(6)::before { content: 'Actions'; }
  tbody td:last-child {
    @apply text-right;
  }
}
</style>