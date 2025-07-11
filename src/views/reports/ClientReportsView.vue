<template>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Rapport Clients</h1>
          <p class="text-gray-600">Analyse de votre portefeuille clients</p>
        </div>
      </div>

      <!-- Client Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ totalClients }}</div>
              <div class="text-sm text-gray-600">Total clients</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ activeClients }}</div>
              <div class="text-sm text-gray-600">Clients actifs</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ newClientsThisMonth }}</div>
              <div class="text-sm text-gray-600">Nouveaux ce mois</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">{{ formatCurrency(averageRevenuePerClient) }}</div>
              <div class="text-sm text-gray-600">Revenus moyen/client</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Client Analysis -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Analyse des clients</h3>
        </div>
        <div class="card-body">
          <p class="text-gray-600">Contenu du rapport des clients à développer...</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref } from 'vue'

  // Mock data
  const totalClients = ref(28)
  const activeClients = ref(24)
  const newClientsThisMonth = ref(3)
  const averageRevenuePerClient = ref(1875)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }
  </script>
