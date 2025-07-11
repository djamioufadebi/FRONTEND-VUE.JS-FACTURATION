<template>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Rapports Dépenses</h1>
          <p class="text-gray-600">Analyse de vos dépenses par catégorie</p>
        </div>
      </div>

      <!-- Expense Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-red-600">{{ formatCurrency(totalExpenses) }}</div>
              <div class="text-sm text-gray-600">Total dépenses</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ totalExpenseCount }}</div>
              <div class="text-sm text-gray-600">Nombre de dépenses</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ formatCurrency(averageExpense) }}</div>
              <div class="text-sm text-gray-600">Dépense moyenne</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Expense Analysis -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Analyse des dépenses</h3>
        </div>
        <div class="card-body">
          <p class="text-gray-600">Contenu du rapport des dépenses à développer...</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed } from 'vue'

  // Mock data
  const totalExpenses = ref(12500)
  const totalExpenseCount = ref(45)

  const averageExpense = computed(() =>
    totalExpenseCount.value > 0 ? totalExpenses.value / totalExpenseCount.value : 0
  )

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }
  </script>
