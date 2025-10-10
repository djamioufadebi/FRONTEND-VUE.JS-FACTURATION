<template>
  <div class="relative p-3">
    <div class="flex flex-col sm:flex-row gap-2 items-center justify-end">
      <div class="w-full sm:w-auto sm:max-w-xs relative">
        <input 
          v-model="searchQuery" 
          type="text"
          placeholder="Rechercher..." 
          class="form-input w-full pr-10"
        />
        <button 
          v-if="searchQuery"
          @click="searchQuery = ''"
          class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
          aria-label="Vider la recherche"
        >
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button 
          ref="filterButton"
          @click.stop="toggleFilterPanel"
          class="btn btn-secondary flex items-center gap-1.5"
          :class="{ 'bg-blue-600 text-white hover:bg-blue-700': isFilterPanelOpen }"
        >
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3c...z" /></svg>
          Filtres
        </button>
        <button @click="resetFilters" class="btn btn-secondary bg-gray-200 hover:bg-gray-300">Réinitialiser</button>
      </div>
    </div>

    <transition
      enter-active-class="transition ease-out duration-200"
      leave-active-class="transition ease-in duration-75"
    >
      <div
        v-if="isFilterPanelOpen"
        ref="filterPanel"
        class="absolute top-full mt-2 right-0 z-50 bg-white p-4 rounded-xl shadow-lg border w-full max-w-lg"
      >
        <div class="max-h-[60vh] overflow-y-auto pr-2">
          <div class="accordion divide-y divide-gray-200">
            <div class="accordion-item">
              <button class="accordion-toggle" @click.stop="setActiveAccordion('dates')">
                <span>Dates</span>
                <svg class="h-5 w-5 transition-transform" :class="{ 'rotate-180': activeAccordion === 'dates' }" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div v-show="activeAccordion === 'dates'" class="accordion-content">
                <div class="space-y-4 pt-2">
                  <div>
                    <label class="form-label">Date de création</label>
                    <input v-model="dateFilter" type="date" class="form-input" />
                  </div>
                  <div>
                    <label class="form-label">Date de début de contrat</label>
                    <input v-model="contractDateFilter" type="date" class="form-input" />
                  </div>
                   <div>
                    <label class="form-label">Date de fin de contrat</label>
                    <input v-model="contractEndDateFilter" type="date" class="form-input" />
                  </div>
                </div>
              </div>
            </div>

            <div class="accordion-item">
              <button class="accordion-toggle" @click.stop="setActiveAccordion('status')">
                <span>Statut</span>
                <svg class="h-5 w-5" :class="{ 'rotate-180': activeAccordion === 'status' }" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div v-show="activeAccordion === 'status'" class="accordion-content">
                <div class="pt-2">
                  <label class="form-label">Statut</label>
                  <select v-model="statusFilter" class="form-input">
                    <option value="">Tous</option>
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('finance')">
                    <span>Finance</span>
                    <svg class="h-5 w-5 transition-transform" :class="{ 'rotate-180': activeAccordion === 'finance' }" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 9l-7 7-7-7" /></svg>
                </button>
                <div v-show="activeAccordion === 'finance'" class="accordion-content">
                    <div class="space-y-4 pt-2">
                        <div>
                            <label class="form-label">Taux horaire</label>
                            <input v-model.number="hourlyRateFilter" type="number" step="0.01" min="0" placeholder="Taux horaire" class="form-input" />
                        </div>
                        <div>
                            <label class="form-label">Devise</label>
                            <select v-model="currencyFilter" class="form-input">
                                <option value="">Toutes</option>
                                <option value="EUR">EUR</option>
                                <option value="CAD">CAD</option>
                                <option value="XOF">XOF</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div class="accordion-item">
              <button class="accordion-toggle" @click.stop="setActiveAccordion('location')">
                <span>Localisation</span>
                <svg class="h-5 w-5" :class="{ 'rotate-180': activeAccordion === 'location' }" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div v-show="activeAccordion === 'location'" class="accordion-content">
                <div class="space-y-4 pt-2">
                  <div>
                    <label class="form-label">Ville</label>
                    <input v-model="cityFilter" type="text" placeholder="Ville" class="form-input" />
                  </div>
                  <div>
                    <label class="form-label">Code postal</label>
                    <input v-model="postalCodeFilter" type="text" placeholder="Code postal" class="form-input" />
                  </div>
                  <div>
                    <label class="form-label">Pays</label>
                    <input v-model="countryFilter" type="text" placeholder="Pays" class="form-input" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { debounce } from 'lodash';
import type { Filters } from '../../types/client';

const emit = defineEmits<{ (e: 'update-filters', filters: Partial<Filters>): void }>();

// Refs locales pour chaque champ de filtre
const searchQuery = ref('');
const statusFilter = ref('');
const dateFilter = ref('');
const contractDateFilter = ref('');
const contractEndDateFilter = ref('');
const hourlyRateFilter = ref<number | null>(null);
const currencyFilter = ref('');
const cityFilter = ref('');
const postalCodeFilter = ref('');
const countryFilter = ref('');

// Refs pour la gestion de l'UI
const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterButton = ref<HTMLElement | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

const applyFilters = () => {
  const filters: Partial<Filters> = {
    searchQuery: searchQuery.value || '',
    statusFilter: statusFilter.value || '',
    dateFilter: dateFilter.value || '',
    contractDateFilter: contractDateFilter.value || '',
    contractEndDateFilter: contractEndDateFilter.value || '',
    hourlyRateFilter: hourlyRateFilter.value ?? null,
    currencyFilter: currencyFilter.value || '',
    cityFilter: cityFilter.value || '',
    postalCodeFilter: postalCodeFilter.value || '',
    countryFilter: countryFilter.value || '',
  };
  emit('update-filters', filters);
};

const resetFilters = () => {
  searchQuery.value = '';
  statusFilter.value = '';
  dateFilter.value = '';
  contractDateFilter.value = '';
  contractEndDateFilter.value = '';
  hourlyRateFilter.value = null;
  currencyFilter.value = '';
  cityFilter.value = '';
  postalCodeFilter.value = '';
  countryFilter.value = '';
  applyFilters();
};

const toggleFilterPanel = () => { isFilterPanelOpen.value = !isFilterPanelOpen.value; };
const setActiveAccordion = (key: string) => { activeAccordion.value = activeAccordion.value === key ? null : key; };

const closeOnClickOutside = (event: MouseEvent) => {
  if (
    isFilterPanelOpen.value &&
    filterButton.value && !filterButton.value.contains(event.target as Node) &&
    filterPanel.value && !filterPanel.value.contains(event.target as Node)
  ) {
    isFilterPanelOpen.value = false;
  }
};

onMounted(() => document.addEventListener('click', closeOnClickOutside));
onUnmounted(() => document.removeEventListener('click', closeOnClickOutside));

watch(
  [searchQuery, statusFilter, dateFilter, contractDateFilter, contractEndDateFilter, hourlyRateFilter, currencyFilter, cityFilter, postalCodeFilter, countryFilter],
  debounce(applyFilters, 500)
);
</script>

<style scoped>
.form-input { @apply w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500; }
.form-label { @apply block text-xs font-medium text-gray-600 mb-1; }
.btn { @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-secondary { @apply bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 focus:ring-blue-500; }
.accordion-item { @apply border-t border-slate-200 first:border-t-0; }
.accordion-toggle { @apply flex items-center justify-between w-full py-3 font-medium text-slate-700 hover:bg-slate-50 px-2 rounded-md; }
.accordion-content { @apply p-2; }
</style>