<template>
  <div class="container mx-auto p-2" ref="componentContainer">
    <div class="flex flex-wrap items-center gap-6">
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <div class="relative" ref="filterByContainer">
          <select id="filter-by" v-model="filterStore.filterBy" class="form-select rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 w-full sm:w-48 lg:w-64 py-3"
            aria-label="Filtrer par période">
            <option value="all">Tout</option>
            <option value="week">Semaine en cours</option>
            <option value="month">Mois en cours</option>
            <option value="custom">Personnalisé</option>
          </select>
          <div v-if="isCustomPanelOpen"
            class="absolute z-50 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-80 lg:w-96"
            ref="customFilterPanel">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="form-label">Date de début</label>
                <input v-model="filterStore.customStartDate" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">Date de fin</label>
                <input v-model="filterStore.customEndDate" type="date" class="form-input" />
              </div>
            </div>
            <div class="flex justify-end mt-2 space-x-2">
            <button @click="resetCustomFilters"
              class="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
              Réinitialiser
            </button>
            <button @click="closeCustomFilter" class="px-4 py-2 text-sm text-white bg-red-500 rounded-md hover:bg-red-600">
              Fermer
            </button>
          </div>
          </div>
        </div>
      </div>

      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select id="client" v-model="filterStore.client"
          class="w-full lg:w-64 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Sélectionner un client">
          <option value="">Tous les clients</option>
          <option v-for="client in clients" :key="client.id" :value="client.id.toString()">
            {{ client.name }}
          </option>
        </select>
      </div>

      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select id="currency" v-model="filterStore.currency"
          class="w-full lg:w-48 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Sélectionner une devise">
          <option value="CAD">CAD</option>
          <option value="USD">USD</option>
          <option value="XOF">XOF</option>
        </select>
      </div>
      
      <button @click="$emit('download-summary')"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold hover:from-blue-600 hover:to-indigo-700 transition focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg">
        Télécharger ce résumé
      </button>
    </div>
    
    <div v-if="filterStore.activeFilters.length > 0" class="mt-4 flex flex-wrap items-center gap-2">
      <span class="text-sm font-semibold text-gray-600">Filtres actifs:</span>
      <span
        v-for="filter in filterStore.activeFilters"
        :key="filter.key"
        class="flex items-center gap-2 bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full"
      >
        <span>
          <span class="font-bold">{{ filter.label }}:</span> {{ filter.value }}
        </span>
        <button 
          @click="filterStore.removeFilter(filter.key)" 
          class="text-white hover:text-white focus:outline-none"
          :aria-label="`Supprimer le filtre ${filter.label}`"
        >
          <i class="fas fa-times-circle"></i>
        </button>
      </span>
      
      <button 
        @click="filterStore.reset()" 
        class="text-sm text-red-500 hover:text-red-700 hover:underline font-semibold ml-2"
        title="Réinitialiser tous les filtres"
      >
        Effacer
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, onMounted, onUnmounted, defineEmits, watch } from "vue";
import { Client } from "../../types";
import { useFilterStore } from "../../stores/filters";

defineProps<{
  clients: Client[];
}>();

defineEmits(['download-summary']);

const filterStore = useFilterStore();
const customFilterPanel = ref<HTMLElement | null>(null);
const filterByContainer = ref<HTMLElement | null>(null);

// NOUVEAU : État local pour gérer la visibilité du panneau de dates
const isCustomPanelOpen = ref(false);

const resetCustomFilters = () => {
  filterStore.setCustomDateRange({ startDate: "", endDate: "" });
};

const closeCustomFilter = () => {
  isCustomPanelOpen.value = false;
};
const handleClickOutside = (event: MouseEvent) => {
  if (
    isCustomPanelOpen.value && // On vérifie si le panneau est ouvert
    filterByContainer.value &&
    !filterByContainer.value.contains(event.target as Node)
  ) {
    isCustomPanelOpen.value = false; // On ferme le panneau
  }
};

// NOUVEAU : Un watcher pour synchroniser l'ouverture/fermeture du panneau
// avec la sélection dans le menu déroulant.
watch(() => filterStore.filterBy, (newFilterBy) => {
  if (newFilterBy === 'custom') {
    isCustomPanelOpen.value = true;
  } else {
    isCustomPanelOpen.value = false;
  }
});

onMounted(() => {
  document.addEventListener("click", handleClickOutside, true);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside, true);
});
</script>

<style scoped>
.form-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
}
.form-label {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}
</style>