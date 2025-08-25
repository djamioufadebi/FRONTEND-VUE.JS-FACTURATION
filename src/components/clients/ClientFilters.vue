<template>
  <div class="relative p-3 flex flex-col gap-4 mt-2 dark:text-white" @click="handleOutsideClick">
    <div class="flex flex-col sm:flex-row gap-4 items-end justify-end dark:hover:text-gray-300">
      <!-- Bouton Filtres (avec champ de recherche) -->
        <div class="relative z-20 flex items-end gap-4">
            <div class="relative flex-1 min-w-0 sm:w-1/3 sm:flex-shrink-0 z-10">
                <input
                    v-model="searchQuery"
                    type="text"
                    id="searchQuery"
                    placeholder="Rechercher..."
                    class="pl-8 pr-1 py-1 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    :class="{ 'border-red-500': errors.searchQuery }"
                    aria-label="Rechercher un client"
                    @input="debounceEmit"
                />
                <p v-if="errors.searchQuery" class="mt-1 text-xs text-red-600">{{ errors.searchQuery }}</p>
            </div>
            <button
            @click.stop="toggleFilterPanel"
            class="btn-secondary flex items-center gap-2 bg-gray-200 hover:bg-gray-300"
            :class="{ 'bg-primary-600 text-white': isFilterPanelOpen }"
            >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-5"
            >
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            Filtres
            </button>
        </div>

      <!-- Bouton Réinitialiser -->
      <div class="mt-2 sm:mt-0">
        <button @click="resetFilters" class="btn-secondary bg-gray-200 hover:bg-gray-300">Réinitialiser</button>
      </div>
    </div>

    <!-- Panneau flottant des filtres -->
    <div
      v-if="isFilterPanelOpen"
      ref="filterPanel"
      class="absolute top-16 right-4 z-50 bg-white p-4 rounded-lg shadow-lg w-full max-w-md max-h-[60vh] overflow-y-auto"
      :class="{ 'opacity-0 scale-95': !isFilterPanelOpen, 'opacity-100 scale-100': isFilterPanelOpen }"
      @click.stop
      style="transition: opacity 0.3s ease, transform 0.3s ease;"
    >
      <div class="accordion divide-neutral/20 divide-y">
        <!-- Catégorie Dates -->
        <div class="accordion-item" :id="'dates-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'dates-filter-collapse'"
            :aria-expanded="activeAccordion === 'dates'"
            @click.stop="setActiveAccordion('dates')"
          >
            Dates
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'dates' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'dates-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'dates' }"
            :aria-labelledby="'dates-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="dateFilter" class="block text-xs font-medium text-gray-500 mb-1">Date de création</label>
                <input
                  v-model="dateFilter"
                  type="date"
                  id="dateFilter"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.dateFilter }"
                  aria-label="Filtrer par date de création"
                  @change="debounceEmit"
                />
                <p v-if="errors.dateFilter" class="mt-1 text-xs text-red-600">{{ errors.dateFilter }}</p>
              </div>
              <div class="mt-2">
                <label for="contractDateFilter" class="block text-xs font-medium text-gray-500 mb-1">Date de contrat (début)</label>
                <input
                  v-model="contractDateFilter"
                  type="date"
                  id="contractDateFilter"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.contractDateFilter }"
                  aria-label="Filtrer par date de début de contrat"
                  @change="debounceEmit"
                />
                <p v-if="errors.contractDateFilter" class="mt-1 text-xs text-red-600">{{ errors.contractDateFilter }}</p>
              </div>
              <div class="mt-2">
                <label for="contractEndDateFilter" class="block text-xs font-medium text-gray-500 mb-1">Date de contrat (fin)</label>
                <input
                  v-model="contractEndDateFilter"
                  type="date"
                  id="contractEndDateFilter"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.contractEndDateFilter }"
                  aria-label="Filtrer par date de fin de contrat"
                  @change="debounceEmit"
                />
                <p v-if="errors.contractEndDateFilter" class="mt-1 text-xs text-red-600">{{ errors.contractEndDateFilter }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Catégorie Statut -->
        <div class="accordion-item" :id="'status-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'status-filter-collapse'"
            :aria-expanded="activeAccordion === 'status'"
            @click.stop="setActiveAccordion('status')"
          >
            Statut
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'status' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'status-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'status' }"
            :aria-labelledby="'status-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="statusFilter" class="block text-xs font-medium text-gray-500 mb-1">Statut</label>
                <select
                  v-model="statusFilter"
                  id="statusFilter"
                  class="form-select w-full"
                  :class="{ 'border-red-500': errors.statusFilter }"
                  aria-label="Filtrer par statut"
                  @change="debounceEmit"
                >
                  <option value="">Tous</option>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
                <p v-if="errors.statusFilter" class="mt-1 text-xs text-red-600">{{ errors.statusFilter }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Catégorie Finance -->
        <div class="accordion-item" :id="'finance-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'finance-filter-collapse'"
            :aria-expanded="activeAccordion === 'finance'"
            @click.stop="setActiveAccordion('finance')"
          >
            Finance
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'finance' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'finance-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'finance' }"
            :aria-labelledby="'finance-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="hourlyRateFilter" class="block text-xs font-medium text-gray-500 mb-1">Taux horaire</label>
                <input
                  v-model.number="hourlyRateFilter"
                  type="number"
                  step="0.01"
                  min="0"
                  id="hourlyRateFilter"
                  placeholder="Taux horaire"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.hourlyRateFilter }"
                  aria-label="Filtrer par taux horaire"
                  @input="debounceEmit"
                />
                <p v-if="errors.hourlyRateFilter" class="mt-1 text-xs text-red-600">{{ errors.hourlyRateFilter }}</p>
              </div>
              <div class="mt-2">
                <label for="currencyFilter" class="block text-xs font-medium text-gray-500 mb-1">Monnaie</label>
                <select
                  v-model="currencyFilter"
                  id="currencyFilter"
                  class="form-select w-full"
                  :class="{ 'border-red-500': errors.currencyFilter }"
                  aria-label="Filtrer par monnaie"
                  @change="debounceEmit"
                >
                  <option value="">Toutes</option>
                  <option value="EUR">EUR</option>
                  <option value="CAD">CAD</option>
                  <option value="XOF">XOF</option>
                </select>
                <p v-if="errors.currencyFilter" class="mt-1 text-xs text-red-600">{{ errors.currencyFilter }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Catégorie Localisation -->
        <div class="accordion-item" :id="'location-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'location-filter-collapse'"
            :aria-expanded="activeAccordion === 'location'"
            @click.stop="setActiveAccordion('location')"
          >
            Localisation
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'location' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'location-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'location' }"
            :aria-labelledby="'location-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="cityFilter" class="block text-xs font-medium text-gray-500 mb-1">Ville</label>
                <input
                  v-model="cityFilter"
                  type="text"
                  id="cityFilter"
                  placeholder="Ville"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.cityFilter }"
                  aria-label="Filtrer par ville"
                  @input="debounceEmit"
                />
                <p v-if="errors.cityFilter" class="mt-1 text-xs text-red-600">{{ errors.cityFilter }}</p>
              </div>
              <div class="mt-2">
                <label for="postalCodeFilter" class="block text-xs font-medium text-gray-500 mb-1">Code postal</label>
                <input
                  v-model="postalCodeFilter"
                  type="text"
                  id="postalCodeFilter"
                  placeholder="Code postal"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.postalCodeFilter }"
                  aria-label="Filtrer par code postal"
                  @input="debounceEmit"
                />
                <p v-if="errors.postalCodeFilter" class="mt-1 text-xs text-red-600">{{ errors.postalCodeFilter }}</p>
              </div>
              <div class="mt-2">
                <label for="countryFilter" class="block text-xs font-medium text-gray-500 mb-1">Pays</label>
                <input
                  v-model="countryFilter"
                  type="text"
                  id="countryFilter"
                  placeholder="Pays"
                  class="form-input w-full"
                  :class="{ 'border-red-500': errors.countryFilter }"
                  aria-label="Filtrer par pays"
                  @input="debounceEmit"
                />
                <p v-if="errors.countryFilter" class="mt-1 text-xs text-red-600">{{ errors.countryFilter }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { debounce } from 'lodash';
import type { Filters } from '../../stores/clients';

interface FilterErrors {
  searchQuery?: string;
  statusFilter?: string;
  dateFilter?: string;
  contractDateFilter?: string;
  contractEndDateFilter?: string;
  hourlyRateFilter?: string;
  currencyFilter?: string;
  cityFilter?: string;
  postalCodeFilter?: string;
  countryFilter?: string;
  typeFilter?: string;
}

const emit = defineEmits<{
  (e: 'update:filters', filters: Filters): void;
}>();

const searchQuery = defineModel<string>('searchQuery', { default: '' });
const statusFilter = defineModel<string>('statusFilter', { default: '' });
const dateFilter = defineModel<string>('dateFilter', { default: '' });
const contractDateFilter = defineModel<string>('contractDateFilter', { default: '' });
const contractEndDateFilter = defineModel<string>('contractEndDateFilter', { default: '' });
const hourlyRateFilter = defineModel<number | null>('hourlyRateFilter', { default: null });
const currencyFilter = defineModel<string>('currencyFilter', { default: '' });
const cityFilter = defineModel<string>('cityFilter', { default: '' });
const postalCodeFilter = defineModel<string>('postalCodeFilter', { default: '' });
const countryFilter = defineModel<string>('countryFilter', { default: '' });
const typeFilter = defineModel<string>('typeFilter', { default: '' });

const errors = ref<FilterErrors>({});
const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

const toggleFilterPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value;
  if (!isFilterPanelOpen.value) {
    activeAccordion.value = null; // Réinitialiser l'accordéon actif
  }
};

const setActiveAccordion = (key: string) => {
  activeAccordion.value = activeAccordion.value === key ? null : key;
};

const handleOutsideClick = (event: MouseEvent) => {
  if (isFilterPanelOpen.value && filterPanel.value) {
    const panel = filterPanel.value;
    if (!panel.contains(event.target as Node)) {
      toggleFilterPanel();
    }
  }
};

const validateFilters = (): boolean => {
  errors.value = {};

  if (hourlyRateFilter.value !== null && (hourlyRateFilter.value < 0 || isNaN(hourlyRateFilter.value))) {
    errors.value.hourlyRateFilter = 'Le taux horaire doit être un nombre positif';
  }

  if (dateFilter.value && !isValidDate(dateFilter.value)) {
    errors.value.dateFilter = 'Date de création invalide';
  }

  if (contractDateFilter.value && !isValidDate(contractDateFilter.value)) {
    errors.value.contractDateFilter = 'Date de début de contrat invalide';
  }

  if (contractEndDateFilter.value && !isValidDate(contractEndDateFilter.value)) {
    errors.value.contractEndDateFilter = 'Date de fin de contrat invalide';
  }

  if (contractDateFilter.value && contractEndDateFilter.value && new Date(contractDateFilter.value) > new Date(contractEndDateFilter.value)) {
    errors.value.contractEndDateFilter = 'La date de fin doit être postérieure à la date de début';
  }

  if (postalCodeFilter.value && !/^\d{5}$/.test(postalCodeFilter.value)) {
    errors.value.postalCodeFilter = 'Le code postal doit être un code à 5 chiffres';
  }

  if (currencyFilter.value && !['EUR', 'CAD', 'XOF'].includes(currencyFilter.value)) {
    errors.value.currencyFilter = 'Monnaie invalide';
  }

  if (cityFilter.value && cityFilter.value.length < 2) {
    errors.value.cityFilter = 'La ville doit comporter au moins 2 caractères';
  }

  if (searchQuery.value && searchQuery.value.length < 2) {
    errors.value.searchQuery = 'La recherche doit comporter au moins 2 caractères';
  }

  if (countryFilter.value && countryFilter.value.length < 2) {
    errors.value.countryFilter = 'Le pays doit comporter au moins 2 caractères';
  }

  return Object.keys(errors.value).length === 0;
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
  typeFilter.value = '';
  errors.value = {};
  if (isFilterPanelOpen.value) {
    toggleFilterPanel(); // Fermer le panneau après réinitialisation
  }
};

const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

const debounceEmit = debounce(() => {
  if (validateFilters()) {
    emit('update:filters', {
      searchQuery: searchQuery.value,
      statusFilter: statusFilter.value,
      dateFilter: dateFilter.value,
      contractDateFilter: contractDateFilter.value,
      contractEndDateFilter: contractEndDateFilter.value,
      hourlyRateFilter: hourlyRateFilter.value,
      currencyFilter: currencyFilter.value,
      cityFilter: cityFilter.value,
      postalCodeFilter: postalCodeFilter.value,
      countryFilter: countryFilter.value,
      typeFilter: typeFilter.value,
    });
  }
}, 500);

// Gestion du clic à l'extérieur avec ajout et suppression d'écouteurs
onMounted(() => {
  document.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});
</script>

<style scoped>
.accordion {
  @apply divide-y divide-neutral-200;
}
.accordion-item {
  @apply py-2;
}
.accordion-toggle {
  @apply w-full text-sm font-medium text-gray-700 hover:text-gray-900;
}
.accordion-toggle::after {
  content: '';
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 6px solid currentColor;
  transition: transform 0.3s ease;
}
.accordion-toggle[aria-expanded="true"]::after {
  transform: rotate(180deg);
}
.accordion-content {
  @apply w-full;
}
.form-input,
.form-select {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
</style>