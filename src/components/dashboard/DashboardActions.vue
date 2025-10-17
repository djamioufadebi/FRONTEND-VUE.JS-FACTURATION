<template>
  <div class="container mx-auto p-2" ref="componentContainer">
    <div class="flex flex-wrap gap-6">
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <div class="relative" ref="filterByContainer">
          <select id="filter-by" v-model="filterStore.filterBy" class="form-select rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 w-full sm:w-48 lg:w-64 py-3"
            aria-label="Filtrer par période">
            <option value="all">Tout</option>
            <option value="week">Semaine en cours</option>
            <option value="month">Mois en cours</option>
            <option value="custom">Personnalisé</option>
          </select>
          <div v-if="filterStore.filterBy === 'custom'"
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
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, onMounted, onUnmounted, defineEmits } from "vue";
import { Client } from "../../types";
import { useFilterStore } from "../../stores/filters";
import { useToastStore } from "../../stores/toast";

// Les props ne contiennent plus les filtres, juste la liste des clients
defineProps<{
  clients: Client[];
}>();

// L'emit sert uniquement pour le téléchargement
defineEmits(['download-summary']);

const filterStore = useFilterStore();
const toastStore = useToastStore();
const customFilterPanel = ref<HTMLElement | null>(null);
const componentContainer = ref<HTMLElement | null>(null);
const filterByContainer = ref<HTMLElement | null>(null);

const resetCustomFilters = () => {
  // On utilise l'action du store pour réinitialiser les dates
  filterStore.setCustomDateRange({ startDate: "", endDate: "" });
};

const closeCustomFilter = () => {
  // Si on ferme le panneau personnalisé, on revient au filtre par défaut 'mois'
  filterStore.setFilterBy("month");
};

// Fermer le panneau des dates personnalisées en cliquant en dehors
const handleClickOutside = (event: MouseEvent) => {
  if (
    filterStore.filterBy === 'custom' &&
    filterByContainer.value &&
    !filterByContainer.value.contains(event.target as Node)
  ) {
    closeCustomFilter();
  }
};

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