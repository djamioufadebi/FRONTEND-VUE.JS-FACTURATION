<template>
    <div class="bg-white p-6 rounded-lg shadow flex flex-col gap-4 mt-4">
      <div class="flex items-center gap-3">
        <span class="text-lg font-semibold text-gray-700">Filtres</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <!-- Recherche -->
        <div class="relative">
          <label for="searchQuery" class="block text-xs font-medium text-gray-500 mb-1">Rechercher</label>
          <MagnifyingGlassIcon class="absolute left-3 top-9 h-5 w-5 text-gray-400 pointer-events-none" />
          <input
            v-model="searchQuery"
            type="text"
            id="searchQuery"
            placeholder="Rechercher..."
            class="pl-10 pr-4 py-2 border rounded-lg w-full"
            :class="{ 'border-red-500': errors.searchQuery }"
            aria-label="Rechercher un client"
            @input="debounceEmit"
          />
          <p v-if="errors.searchQuery" class="mt-1 text-xs text-red-600">{{ errors.searchQuery }}</p>
        </div>

        <!-- Statut -->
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

        <!-- Date de début de contrat -->
        <div>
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

        <!-- Date de fin de contrat -->
        <!-- <div>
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
        </div> -->

        <!-- Taux horaire -->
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

        <!-- Monnaie -->
        <div>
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

        <!-- Ville -->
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

        <!-- Code postal -->
        <div>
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

        <!-- Pays -->
        <div>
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

        <div>
            <button @click="resetFilters" class="btn-secondary mt-4">Réinitialiser</button>
        </div>

        <!-- Type -->
        <!-- <div>
          <label for="typeFilter" class="block text-xs font-medium text-gray-500 mb-1">Type</label>
          <select
            v-model="typeFilter"
            id="typeFilter"
            class="form-select w-full"
            :class="{ 'border-red-500': errors.typeFilter }"
            aria-label="Filtrer par type"
            @change="debounceEmit"
          >
            <option value="">Tous</option>
            <option value="individual">Individuel</option>
            <option value="company">Entreprise</option>
          </select>
          <p v-if="errors.typeFilter" class="mt-1 text-xs text-red-600">{{ errors.typeFilter }}</p>
        </div> -->
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref } from 'vue';
  import { debounce } from 'lodash';
  import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';
  import type { Filters } from '../../stores/clients';

  // Interface pour les erreurs de validation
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

  // Validation des filtres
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


    // Réinitialise les filtres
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

  // Vérifie si une date est valide
  const isValidDate = (dateString: string): boolean => {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  };

  // Émission des filtres avec débouncing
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