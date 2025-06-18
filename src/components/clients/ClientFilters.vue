<template>
  <div class="flex items-center space-x-2 mt-4">
    <!-- Search Filter -->
    <div class="relative">
      <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Rechercher..."
        class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:w-64 w-full"
        @input="debounceSearch"
        aria-label="Rechercher un client"
      />
    </div>
    <!-- Status Filter -->
    <select
      v-model="statusFilter"
      class="form-select py-2 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:w-32 w-full"
      aria-label="Filtrer par statut"
      @change="emitFilterUpdate"
    >
      <option value="">Tous</option>
      <option value="active">Actif</option>
      <option value="inactive">Inactif</option>
    </select>
    <!-- Date Filter -->
    <input
      v-model="dateFilter"
      type="date"
      class="form-input py-2 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:w-40 w-full"
      aria-label="Filtrer par date de création"
      @change="emitFilterUpdate"
    />
    <!-- Hourly Rate Filter -->
    <input
      v-model.number="hourlyRateFilter"
      type="number"
      step="0.01"
      placeholder="Taux horaire"
      class="form-input py-2 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:w-32 w-full"
      aria-label="Filtrer par taux horaire"
      @change="emitFilterUpdate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { debounce } from 'lodash'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import type { ClientFilters } from '../../types'

const emit = defineEmits(['update:filters'])

const searchQuery = defineModel<string>('searchQuery', { default: '' })
const statusFilter = defineModel<string>('statusFilter', { default: '' })
const dateFilter = defineModel<string>('dateFilter', { default: '' })
const hourlyRateFilter = defineModel<number | null>('hourlyRateFilter', { default: null })

const debounceSearch = debounce(() => {
  emit('update:filters', {
    searchQuery: searchQuery.value,
    statusFilter: statusFilter.value,
    dateFilter: dateFilter.value,
    hourlyRateFilter: hourlyRateFilter.value,
  })
}, 200)

const emitFilterUpdate = () => {
  emit('update:filters', {
    searchQuery: searchQuery.value,
    statusFilter: statusFilter.value,
    dateFilter: dateFilter.value,
    hourlyRateFilter: hourlyRateFilter.value,
  })
}

watch(
  [searchQuery, statusFilter, dateFilter, hourlyRateFilter],
  () => {
    emitFilterUpdate()
  },
  { deep: true }
)
</script>

<style scoped>
.form-input {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
.form-select {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
</style>