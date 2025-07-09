<template>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Total Dépenses</p>
            <p class="text-2xl font-bold text-gray-900">
               <!-- {{ formatCurrency(totalExpenses) }} -->
               {{(totalExpenses) }}

            </p>
          </div>
          <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
            <CurrencyDollarIcon class="h-6 w-6 text-red-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Nombre de Dépenses</p>
            <p class="text-2xl font-bold text-gray-900">
                {{ expensesCount }}</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <DocumentTextIcon class="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Moyenne par Dépense</p>
            <p class="text-2xl font-bold text-gray-900">
              {{ formatCurrency(expensesCount > 0 ? totalExpenses / expensesCount : 0) }}
            </p>
          </div>
          <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
            <ChartBarIcon class="h-6 w-6 text-green-600" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useExpenseStore } from '../../stores/expenses'
import { CurrencyDollarIcon} from '@heroicons/vue/24/outline'
import {  DocumentTextIcon} from '@heroicons/vue/24/outline'
import { ChartBarIcon} from '@heroicons/vue/24/outline'

const expenseStore = useExpenseStore()

const expensesCount = computed(() => expenseStore.expensesCount)
const totalExpenses = computed(() => expenseStore.totalExpenses)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}
</script>