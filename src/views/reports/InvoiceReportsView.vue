<template>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Rapport Factures</h1>
          <p class="text-gray-600">Analyse détaillée de vos factures</p>
        </div>
      </div>

      <!-- Invoice Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ totalInvoices }}</div>
              <div class="text-sm text-gray-600">Total factures</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ paidInvoices }}</div>
              <div class="text-sm text-gray-600">Factures payées</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-yellow-600">{{ pendingInvoices }}</div>
              <div class="text-sm text-gray-600">En attente</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-body">
            <div class="text-center">
              <div class="text-2xl font-bold text-red-600">{{ overdueInvoices }}</div>
              <div class="text-sm text-gray-600">En retard</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Invoice Analysis -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Analyse des factures</h3>
        </div>
        <div class="card-body">
          <p class="text-gray-600">Contenu du rapport des factures à développer...</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref } from 'vue'

  // Mock data
  const totalInvoices = ref(156)
  const paidInvoices = ref(142)
  const pendingInvoices = ref(12)
  const overdueInvoices = ref(2)
  </script>
