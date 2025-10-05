<template>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
    <div class="card">
      <div class="card-body">
        <p class="text-sm font-medium text-gray-600">Total Dépenses</p>
        <p class="text-2xl font-bold text-gray-900">
          {{ formatCurrency(expenseStore.aggregates.total_amount) }}
        </p>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <p class="text-sm font-medium text-gray-600">Nombre de Dépenses</p>
        <p class="text-2xl font-bold text-gray-900">
          {{ expenseStore.pagination.total }}
        </p>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <p class="text-sm font-medium text-gray-600">Moyenne par Dépense</p>
        <p class="text-2xl font-bold text-gray-900">
          {{ formatCurrency(expenseStore.aggregates.average_amount) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useExpenseStore } from '../../stores/expenses'

const expenseStore = useExpenseStore()

// NOUVEAU : Fonction de formatage
const formatCurrency = (value: number | null | undefined, currency = 'CAD') => {
  if (value === null || value === undefined) {
    return '0.00';
  }
  // Utilise l'API Intl pour un formatage propre
  return new Intl.NumberFormat('fr-CA', { // 'fr-CA' pour un format canadien français
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(value);
};
</script>