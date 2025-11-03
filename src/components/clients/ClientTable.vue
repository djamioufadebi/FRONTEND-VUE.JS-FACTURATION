<!-- <template>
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
</style> -->

<!-- <template>
  <DataTable :items="filteredClients" :columns="columns" :loading="loading" :error="error" row-key="id" @sort="onSort">
    <template #empty>
      <div class="card-body text-center py-3 dark:text-white dark:bg-gray-500">
        <UsersIcon class="mx-auto h-6 w-6 text-gray-400" />
        <p class="mt-1 text-[12px] text-gray-900">Aucun client trouvé</p>
        <p class="text-[10px] text-gray-500">Ajoutez un client. Erreur: {{ error || 'Aucune erreur spécifique' }}</p>
        <router-link to="/clients/create" class="mt-1 btn-primary text-[10px] px-2 py-1 inline-block">
          Ajouter un client
        </router-link>
      </div>
    </template>

    <template #cell-name="{ item }">
      <div class="flex items-center space-x-1">
        <div class="h-6 w-6 bg-primary-500 rounded-full flex items-center justify-center">
          <span class="text-white text-[10px] font-medium">{{ item.name ? item.name.charAt(0) : '?' }}</span>
        </div>
        <router-link :to="`/clients/${item.id}/show`"
          class="text-blue-600 text-[12px] hover:text-blue-800 hover:underline transition-colors">
          {{ item.name }}
        </router-link>
      </div>
    </template>

    <template #cell-contact="{ item }">
      <div class="text-[12px] text-gray-900">{{ item.email || 'N/A' }}</div>
      <div class="text-[10px] text-gray-500">{{ item.phone || 'N/A' }}</div>
    </template>
    <template #cell-address="{ item }">
      <div class="text-[12px] text-gray-900 truncate max-w-[80px]">{{ item.address || 'N/A' }}</div>
    </template>

    <template #cell-hourly_rate="{ item }">
      <div class="text-[12px] text-gray-500 text-right">
        {{ item.hourly_rate ? `${item.hourly_rate} ${item.currency || ''}` : 'N/A' }}
      </div>
    </template>

    <template #cell-weekly_working_hours="{ item }">
      <div class="text-[12px] text-gray-500 text-right">{{ item.weekly_working_hours }}</div>
    </template>
    <template #cell-auto_timesheet="{ item }">
      <div v-if="!item.spontaneous" class="flex justify-center">
        <ToggleSwitch :model-value="item.auto_timesheet" @update:model-value="() => toggleAutoTimesheet(item)" />
      </div>
      <div v-else class="text-[12px] text-gray-500 text-center">--</div>
    </template>

    <template #cell-actions="{ item }">
      <DropdownButton class="text-[10px] px-1 py-0.5 bg-gray-100 rounded dropdown-button" button-text="Actions" :items="[
        { label: 'Voir', type: 'router-link', to: `/clients/${item.id}/show`, colorClass: 'text-primary-600 hover:text-primary-800' },
        { label: 'Modifier', type: 'router-link', to: `/clients/${item.id}/edit`, colorClass: 'text-yellow-600 hover:text-yellow-800' },
        { label: 'Supprimer', action: () => item && $emit('delete', item), colorClass: 'text-red-600 hover:text-red-800' }
      ]" />
    </template>
  </DataTable>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { UsersIcon } from '@heroicons/vue/24/outline';
import DataTable, { type DataTableColumn } from '../ui/DataTable.vue';
import DropdownButton from '../ui/DropdownButton.vue';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import type { Client } from '../../stores/clients';
import { useClientStore } from '../../stores/clients';
import { useToastStore } from '../../stores/toast';
import console from 'console';

const props = defineProps<{
  filteredClients: Client[];
  loading: boolean;
  error: string | null;
}>();
const emit = defineEmits(['delete']);

const toastStore = useToastStore();
const clientStore = useClientStore();

const columns = computed<DataTableColumn[]>(() => [
  { key: 'name', label: 'Nom', hiddenBelow: 'sm', truncate: false, sortable: true },
  { key: 'contact', label: 'Contact', hiddenBelow: 'sm' },
  { key: 'address', label: 'Adresse', hiddenBelow: 'md', truncate: true },
  { key: 'hourly_rate', label: 'Taux Horaire', hiddenBelow: 'lg', align: 'right', sortable: true },
  { key: 'weekly_working_hours', label: 'H/hebdo', hiddenBelow: 'lg', align: 'right', sortable: true },
  { key: 'auto_timesheet', label: 'FDT Auto', hiddenBelow: 'lg', align: 'center' },
  { key: 'actions', label: 'Actions', align: 'right' },
]);

// gestion du toast & store comme avant
const toggleAutoTimesheet = (client: Client) => {
  clientStore.toggleAutomaticTimesheet(client.id, client.auto_timesheet);
  toastStore.showToast(client.auto_timesheet ? 'Feuille de temps automatique activée' : 'Feuille de temps automatique desactivée');
};

function onSort({ sortBy, sortDir }: { sortBy: string; sortDir: 'asc' | 'desc' }) {
  console.log('sort request', sortBy, sortDir);
}
</script>

<style scoped>
.dropdown-button {
  @apply opacity-0 group-hover:opacity-100 transition-all duration-200 transform scale-95 group-hover:scale-100;
}
</style> -->

<!-- components/clients/ClientTable.vue -->
<template>
  <DataTablePro
    :items="filteredClients"
    :columns="columns"
    :loading="loading"
    :error="error"
    row-key="id"
    :per-page-options="[10,25,50,100]"
    :server-side="false"      
    v-model:page="page"
    v-model:perPage="perPage"
    v-model:search="search"
    @sort="onSort"
  >
    <!-- Cells comme avant -->
    <template #cell-name="{ item }">
      <div class="flex items-center gap-2">
        <div class="h-6 w-6 bg-primary-500 rounded-full flex items-center justify-center">
          <span class="text-white text-[10px] font-medium">{{ item.name?.charAt(0) ?? '?' }}</span>
        </div>
        <router-link
          :to="`/clients/${item.id}/show`"
          class="text-blue-600 text-[12px] hover:underline"
        >
          {{ item.name }}
        </router-link>
      </div>
    </template>

    <template #cell-contact="{ item }">
      <div class="text-[12px]">{{ item.email || 'N/A' }}</div>
      <div class="text-[11px] text-slate-500">{{ item.phone || 'N/A' }}</div>
    </template>

    <template #cell-address="{ item }">
      <div class="truncate max-w-[140px]">{{ item.address || 'N/A' }}</div>
    </template>

    <template #cell-hourly_rate="{ item }">
      <div class="text-right">{{ item.hourly_rate ? `${item.hourly_rate} ${item.currency || ''}` : 'N/A' }}</div>
    </template>

    <template #cell-weekly_working_hours="{ item }">
      <div class="text-right">{{ item.weekly_working_hours }}</div>
    </template>

    <template #cell-auto_timesheet="{ item }">
      <div v-if="!item.spontaneous" class="flex justify-center">
        <ToggleSwitch
          :model-value="item.auto_timesheet"
          @update:model-value="() => toggleAutoTimesheet(item)"
        />
      </div>
      <div v-else class="text-center text-slate-500">--</div>
    </template>

    <template #cell-actions="{ item }">
      <DropdownButton
        class="text-[10px] px-1 py-0.5 bg-gray-100 rounded"
        button-text="Actions"
        :items="[
          { label: 'Voir', type: 'router-link', to: `/clients/${item.id}/show`, colorClass: 'text-primary-600 hover:text-primary-800' },
          { label: 'Modifier', type: 'router-link', to: `/clients/${item.id}/edit`, colorClass: 'text-yellow-600 hover:text-yellow-800' },
          { label: 'Supprimer', action: () => item && $emit('delete', item), colorClass: 'text-red-600 hover:text-red-800' }
        ]"
      />
    </template>
  </DataTablePro>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import DataTablePro, { type DataTableColumn } from '../ui/DataTablePro.vue';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import DropdownButton from '../ui/DropdownButton.vue';
import type { Client } from '../../stores/clients';
import { useClientStore } from '../../stores/clients';
import { useToastStore } from '../../stores/toast';

const props = defineProps<{
  filteredClients: Client[];
  loading: boolean;
  error: string | null;
}>();
const emit = defineEmits(['delete']);

const toastStore = useToastStore();
const clientStore = useClientStore();

const page = ref(1);
const perPage = ref(10);
const search = ref('');

const columns = computed<DataTableColumn[]>(() => [
  { key: 'name',                  label: 'Name',        hiddenBelow: 'sm', sortable: true },
  { key: 'position',              label: 'Position',    hiddenBelow: 'sm' },        // si tu as la donnée
  { key: 'address',               label: 'Adresse',     hiddenBelow: 'md', truncate: true },
  { key: 'hourly_rate',           label: 'Taux horaire',hiddenBelow: 'lg', align:'right', sortable: true },
  { key: 'weekly_working_hours',  label: 'H/hebdo',     hiddenBelow: 'lg', align:'right', sortable: true },
  { key: 'auto_timesheet',        label: 'FDT Auto',    hiddenBelow: 'lg', align:'center' },
  { key: 'actions',               label: 'Actions',     align:'right' },
]);

const toggleAutoTimesheet = (client: Client) => {
  clientStore.toggleAutomaticTimesheet(client.id, client.auto_timesheet);
  toastStore.showToast(client.auto_timesheet ? 'Feuille de temps automatique activée' : 'Feuille de temps automatique désactivée');
};

function onSort({ sortBy, sortDir }: { sortBy: string; sortDir: 'asc' | 'desc' }) {
  // Passer en serverSide=true si tu veux brancher le tri/filtre/pagination au store
   clientStore.fetchClients(page.value, perPage.value, { sortBy, sortDir, search: search.value });
}
</script>

