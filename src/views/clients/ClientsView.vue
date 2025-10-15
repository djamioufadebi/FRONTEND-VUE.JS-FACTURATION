<template>
  <div class="space-y-6 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">
    <div v-if="loading" class="text-center py-20"></div>
    <div v-else>
      <div class="card bg-white rounded-xl shadow-sm border border-slate-200">
        <div class="card-header flex items-center justify-between p-4 sm:p-6">
          <h3 class="text-lg font-semibold text-slate-800">
            Liste des clients ({{ clientStore.pagination.total }})
          </h3>
          <router-link to="/clients/create" class="btn btn-primary">
            <PlusIcon class="h-5 w-5 mr-2" />
            Ajouter
          </router-link>
        </div>

        <div class="p-4 sm:p-6 border-t border-slate-200">
          <ClientFilters @update-filters="handleFilterUpdate" />
        </div>

        <ClientTable
          :filtered-clients="clientStore.clients"
          :loading="clientStore.loading"
          :error="clientStore.error"
          @delete="deleteClient"
        />

        <div class="flex items-center justify-end gap-4 p-4 border-t border-slate-200"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useClientStore } from '../../stores/clients';
import type { Filters } from '../../stores/clients';
import { PlusIcon } from '@heroicons/vue/24/outline';
import ClientFilters from '../../components/clients/ClientFilters.vue';
import ClientTable from '../../components/clients/ClientTable.vue';

const clientStore = useClientStore();
const loading = ref(true);
const currentFilters = ref<Filters>({
  searchQuery: '',
  statusFilter: '',
  dateFilter: '',
  contractDateFilter: '',
  contractEndDateFilter: '',
  hourlyRateFilter: null,
  currencyFilter: '',
  cityFilter: '',
  houseNumberFilter: '',
  additionalAddressFilter: '',
  spontaneousFilter: undefined,
  postalCodeFilter: '',
  countryFilter: '',
  typeFilter: '',
});
const currentPage = ref(1);
const perPage = ref(10);

const fetchClients = async () => {
  clientStore.fetchClients(currentFilters.value, currentPage.value, perPage.value);
};

const handleFilterUpdate = (newFilters: Partial<Filters>) => {
  currentPage.value = 1;
  currentFilters.value = { ...currentFilters.value, ...newFilters };
  fetchClients();
};

// const changePage = (page: number) => {
//   currentPage.value = page;
//   fetchClients();
// };

const deleteClient = async (client: any) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer le client "${client.name}" ?`)) {
    await clientStore.deleteClient(client.id);
    fetchClients();
  }
};

onMounted(async () => {
  loading.value = true;
  await fetchClients();
  loading.value = false;
});
</script>

<style scoped>
.card {
  @apply bg-white shadow rounded-lg;
}

.card-header {
  @apply px-6 py-4 border-b border-gray-200;
}

.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed;
}

.form-select {
  @apply px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
</style>