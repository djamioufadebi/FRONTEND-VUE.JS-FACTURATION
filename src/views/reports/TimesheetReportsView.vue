<template>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Rapport Temps</h1>
          <p class="text-gray-600">Analyse du temps travaillé et de la productivité</p>
        </div>
      </div>

      <!-- Time Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ totalHours }}h</div>
              <div class="text-sm text-gray-600">Heures totales</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ billableHours }}h</div>
              <div class="text-sm text-gray-600">Heures facturables</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ billabilityRate }}%</div>
              <div class="text-sm text-gray-600">Taux de facturation</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">{{ formatCurrency(averageHourlyRate) }}</div>
              <div class="text-sm text-gray-600">Taux horaire moyen</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Time Analysis -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Analyse du temps</h3>
        </div>
        <div class="card-body">
          <p class="text-gray-600">Contenu du rapport du temps à développer...</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed } from 'vue'

  // Mock data
  const totalHours = ref(168)
  const billableHours = ref(142)
  const averageHourlyRate = ref(85)

  const billabilityRate = computed(() =>
    totalHours.value > 0 ? Math.round((billableHours.value / totalHours.value) * 100) : 0
  )

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }
  </script>
