<template>
  <div v-if="activeFilters.length > 0" class="container mx-auto p-2 flex flex-wrap items-center gap-2">
    <span class="text-sm font-medium text-gray-700">Filtres  :</span>
    
    <!-- Pilules de filtres -->
    <span
      v-for="filter in activeFilters"
      :key="filter.id"
      class="flex items-center bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full"
    >
      {{ filter.label }}
      <button
        @click="filter.action"
        class="ml-2 text-blue-600 hover:text-blue-800 focus:outline-none"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </span>

    <!-- Bouton Tout réinitialiser -->
    <button
      @click="filterStore.resetAllFilters"
      class="text-sm font-medium text-red-600 hover:text-red-800 underline ml-2"
    >
      Réinitialiser
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useFilterStore } from '../../stores/filters';
import { useClientStore } from '../../stores/clients';

const filterStore = useFilterStore();
const clientStore = useClientStore();

// Un "getter" computed qui transforme l'état du store en un tableau de pilules à afficher
const activeFilters = computed(() => {
  const filters = [];

  // 1. Filtre Client
  if (filterStore.client) {
    const client = clientStore.clients.find(c => c.id.toString() === filterStore.client);
    filters.push({
      id: 'client',
      label: `Client : ${client ? client.name : filterStore.client}`,
      action: () => filterStore.resetClient()
    });
  }

  // 2. Filtre Période
  let periodLabel = '';
  if (filterStore.filterBy === 'week') {
    periodLabel = 'Période : Semaine en cours';
  } else if (filterStore.filterBy === 'month') {
    periodLabel = 'Période : Mois en cours';
  } else if (filterStore.filterBy === 'custom' && filterStore.dateRange.startDate && filterStore.dateRange.endDate) {
    periodLabel = `Période : Du ${filterStore.dateRange.startDate} au ${filterStore.dateRange.endDate}`;
  }
  
  if (periodLabel) {
     filters.push({
      id: 'period',
      label: periodLabel,
      action: () => filterStore.resetPeriod()
    });
  }

  return filters;
});
</script>
