<template>
    <div class="space-y-6 mt-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Clients</h1>
          <p class="text-gray-600">Gérez vos clients et leurs informations</p>
        </div>
        <router-link to="/clients/create" class="btn-primary">
          <PlusIcon class="h-5 w-5 mr-2" />
          Ajouter
        </router-link>
      </div>

      <ClientFilters
        v-model:searchQuery="filters.searchQuery"
        v-model:statusFilter="filters.statusFilter"
        v-model:dateFilter="filters.dateFilter"
        v-model:contractDateFilter="filters.contractDateFilter"
        v-model:hourlyRateFilter="filters.hourlyRateFilter"
        v-model:currencyFilter="filters.currencyFilter"
        v-model:cityFilter="filters.cityFilter"
        v-model:postalCodeFilter="filters.postalCodeFilter"
        v-model:countryFilter="filters.countryFilter"
        @update:filters="handleFilterUpdate"
      />

      <div class="card">
        <div class="card-header flex items-center justify-between flex-wrap gap-4">
          <h3 class="text-lg font-medium text-gray-900">
            Liste des clients ({{ clientStore.clientsCount }} / {{ clientStore.pagination.total }})
          </h3>
        </div>

        <ClientTable
          :filtered-clients="clientStore.clients"
          :clients="clientStore.clients"
          :loading="clientStore.loading"
          :error="clientStore.error"
          @delete="deleteClient"
        />
        <div class="flex items-center justify-end gap-4 mt-4 mb-3 p-3">
            <select
                v-model="perPage"
                class="form-select"
                @change="changePage(1)"
            >
                <option value="10">10 par page</option>
                <option value="25">25 par page</option>
                <option value="50">50 par page</option>
                <option value="100">100 par page</option>
            </select>
            <button
                :disabled="clientStore.pagination.current_page <= 1"
                class="btn-primary"
                @click="changePage(clientStore.pagination.current_page - 1)"
            >
                Précédent
            </button>
            <span>Page {{ clientStore.pagination.current_page }} / {{ clientStore.pagination.last_page }}</span>
            <button
                :disabled="clientStore.pagination.current_page >= clientStore.pagination.last_page"
                class="btn-primary"
                @click="changePage(clientStore.pagination.current_page + 1)"
            >
                Suivant
            </button>
        </div>
      </div>
      <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4" aria-live="polite">
        <p class="text-sm text-red-600">{{ clientStore.error }}</p>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, watch } from 'vue';
  import { useClientStore } from '../../stores/clients';
  import type { Client, Filters } from '../../stores/clients';
  import { PlusIcon } from '@heroicons/vue/24/outline';
  import ClientFilters from '../../components/clients/ClientFilters.vue';
  import ClientTable from '../../components/clients/ClientTable.vue';

  const clientStore = useClientStore();
  const filters = ref<Filters>({
    searchQuery: '',
    statusFilter: '',
    dateFilter: '',
    contractDateFilter: '',
    hourlyRateFilter: null,
    currencyFilter: '',
    cityFilter: '',
    postalCodeFilter: '',
    countryFilter: '',
  });
  const currentPage = ref(1);
  const perPage = ref(10);

  const handleFilterUpdate = (newFilters: Filters) => {
    filters.value = newFilters;
    currentPage.value = 1; // Réinitialiser à la première page lors d'un changement de filtre
    clientStore.fetchClients(filters.value, currentPage.value, perPage.value);
  };

  const changePage = (page: number) => {
    currentPage.value = page;
    clientStore.fetchClients(filters.value, currentPage.value, perPage.value);
  };

  // Charger les clients initialement
  clientStore.fetchClients(filters.value, currentPage.value, perPage.value);

  watch(
    [filters, perPage],
    () => {
      handleFilterUpdate(filters.value);
    },
    { deep: true }
  );

  const deleteClient = async (client: Client) => {
    if (client && confirm(`Êtes-vous sûr de vouloir supprimer le client "${client.name || 'Inconnu'}" ?`)) {
      const success = await clientStore.deleteClient(client.id);
      if (!success) {
        alert('Échec de la suppression du client.');
      }
    }
  };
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

