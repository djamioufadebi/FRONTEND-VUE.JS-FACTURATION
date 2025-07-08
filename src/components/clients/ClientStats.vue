<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg sm:text-xl font-medium text-gray-900">Statistiques</h3>
    </div>
    <div class="card-body">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-500">Factures totales</span>
          <span class="text-lg font-bold text-gray-900">0</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-500">Montant total</span>
          <span class="text-lg font-bold text-gray-900">0,00 </span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-500">Dernière facture</span>
          <span class="text-sm text-gray-900">Aucune</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  client: any
}>()
</script> -->

<template>
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg sm:text-xl font-medium text-gray-900">Statistiques</h3>
      </div>
      <div class="card-body">
        <div v-if="stats && clientStore.hasPermission('view-invoices')" class="space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500">Factures totales</span>
            <span class="text-lg font-bold text-gray-900">{{ stats.total_invoices }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500">Montant total</span>
            <span class="text-lg font-bold text-gray-900">{{ stats.total_amount.toFixed(2) }} {{ client.currency || '' }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500">Dernière facture</span>
            <span class="text-sm text-gray-900">
              {{ stats.last_invoice ? formatDate(stats.last_invoice.issue_date) : 'Aucune' }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500">Feuilles de temps</span>
            <span class="text-lg font-bold text-gray-900">{{ client.timesheets_count || 0 }}</span>
          </div>
        </div>
        <div v-else class="text-center py-4">
          <p class="text-gray-500">Aucune statistique disponible ou permission insuffisante</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { formatDate } from '../../utils/date';
  import { useClientStore } from '../../stores/clients';
  import type { Client, Invoice } from '../../types/client';

  const clientStore = useClientStore();

  defineProps<{
    client: Client;
    stats: { total_invoices: number; total_amount: number; last_invoice: Invoice | null } | null;
  }>();
  </script>

  <style scoped>
  .card {
    @apply bg-white shadow-md rounded-lg border border-gray-200;
  }

  .card-header {
    @apply px-4 py-5 sm:px-6;
  }

  .card-body {
    @apply space-y-6 p-4 sm:p-6;
  }
  </style>