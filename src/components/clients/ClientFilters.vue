<template>
  <div class="relative p-3 flex flex-col gap-4 mt-2">
    <div class="flex flex-col sm:flex-row gap-4 items-start">
        <div class="relative flex-1 min-w-0 z-10">

            <input
            v-model="searchQuery"
            type="text"
            id="searchQuery"
            placeholder="Rechercher..."
            class="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            :class="{ 'border-red-500': errors.searchQuery }"
            aria-label="Rechercher un client"
            @input="debounceEmit"
            />
            <p v-if="errors.searchQuery" class="mt-1 text-xs text-red-600">{{ errors.searchQuery }}</p>
        </div>

      <!-- Collapse des filtres flottant -->
        <div class="flex-1 min-w-0 z-20">

            <details class="group relative">
                <summary
                    class="flex items-center justify-between border-b border-gray-300 pb-1 text-gray-700 transition-colors hover:border-gray-400 hover:text-gray-900 [&::-webkit-details-marker]:hidden"
                >
                    <span class="text-sm font-medium">Filtres</span>
                    <span class="transition-transform group-open:-rotate-180">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="size-4">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                        </svg>
                    </span>
                </summary>

                <div
                    class="absolute top-full left-0 w-full divide-y divide-gray-300 rounded border border-gray-300 bg-white shadow-lg mt-2 p-4 z-30 transition-all duration-300 ease-in-out group-open:max-h-96 group-open:opacity-100 group-closed:max-h-0 group-closed:opacity-0 overflow-y-auto">
                <!-- Sous-catégorie Dates -->
                <details class="group relative">
                <summary
                    class="flex items-center justify-between px-3 py-2 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden">
                    <span class="text-sm font-medium">Dates</span>
                    <span class="transition-transform group-open:-rotate-180">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width="1.5"
                        stroke="currentColor"
                        class="size-4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                    </span>
                </summary>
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
                            @change="debounceEmit"/>
                        <p v-if="errors.dateFilter" class="mt-1 text-xs text-red-600">{{ errors.dateFilter }}</p>
                    </div>
                    <div class="mt-2">
                    <label for="contractDateFilter" class="block text-xs font-medium text-gray-500 mb-1"
                        >Date de contrat (début)</label>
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
                    <label for="contractEndDateFilter" class="block text-xs font-medium text-gray-500 mb-1"
                        >Date de contrat (fin)</label
                    >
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
                </details>

                <!-- Sous-catégorie Statut -->
                <details class="group relative">
                    <summary
                        class="flex items-center justify-between px-3 py-2 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
                    >
                        <span class="text-sm font-medium">Statut</span>
                        <span class="transition-transform group-open:-rotate-180">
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
                    </summary>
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
                </details>

                <!-- Sous-catégorie Finance -->
                <details class="group relative">
                    <summary
                        class="flex items-center justify-between px-3 py-2 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden">
                        <span class="text-sm font-medium">Finance</span>
                        <span class="transition-transform group-open:-rotate-180">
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
                    </summary>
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
                            <p v-if="errors.hourlyRateFilter" class="mt-1 text-xs text-red-600">
                                {{ errors.hourlyRateFilter }}
                            </p>
                        </div>
                        <div class="mt-2">
                            <label for="currencyFilter" class="block text-xs font-medium text-gray-500 mb-1">Monnaie</label>
                            <select
                                v-model="currencyFilter"
                                id="currencyFilter"
                                class="form-select w-full"
                                :class="{ 'border-red-500': errors.currencyFilter }"
                                aria-label="Filtrer par monnaie"
                                @change="debounceEmit">
                                <option value="">Toutes</option>
                                <option value="EUR">EUR</option>
                                <option value="CAD">CAD</option>
                                <option value="XOF">XOF</option>
                            </select>
                            <p v-if="errors.currencyFilter" class="mt-1 text-xs text-red-600">
                                {{ errors.currencyFilter }}
                            </p>
                        </div>
                    </div>
                </details>

                <!-- Sous-catégorie Localisation -->
                <details class="group relative">
                    <summary
                        class="flex items-center justify-between px-3 py-2 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
                    >
                        <span class="text-sm font-medium">Localisation</span>
                        <span class="transition-transform group-open:-rotate-180">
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
                    </summary>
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
                </details>
            </div>
            </details>
        <!-- Bouton Réinitialiser en dehors du collapse -->
            <div class="mt-4">
                <button @click="resetFilters" class="btn-secondary">Réinitialiser</button>
            </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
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
</script>

<style scoped>
.form-input {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
.form-select {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
</style>