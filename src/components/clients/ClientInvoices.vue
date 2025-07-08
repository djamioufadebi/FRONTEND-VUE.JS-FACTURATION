<template>
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg sm:text-xl font-medium text-gray-900">Factures récentes</h3>
          <router-link v-if="clientStore.hasPermission('create-invoices')" :to="`/invoices/create?client=${client.id}`" class="btn-primary">
            Nouvelle
          </router-link>
        </div>
      </div>
      <div class="card-body">
        <div v-if="invoices.length > 0 && clientStore.hasPermission('view-invoices')" class="space-y-4">
          <div
            v-for="invoice in invoices"
            :key="invoice.id"
            class="flex items-center justify-between border-b border-gray-200 py-2"
          >
            <div>
              <router-link :to="`/invoices/${invoice.id}`" class="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                {{ invoice.invoice_number }}
              </router-link>
              <p class="text-sm text-gray-500">{{ formatDate(invoice.issue_date) }}</p>
            </div>
            <div class="text-sm">
              <span :class="{
                'text-green-600': invoice.status === 'paid',
                'text-red-600': invoice.status === 'overdue',
                'text-gray-600': invoice.status === 'draft' || invoice.status === 'sent',
              }">
                {{ invoice.status === 'paid' ? 'Payée' : invoice.status === 'overdue' ? 'En retard' : invoice.status === 'draft' ? 'Brouillon' : 'Envoyée' }}
              </span>
              <p class="text-gray-900">{{ Number(invoice.total_ttc).toFixed(2) }} {{ client.currency || '' }}</p>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-6 sm:py-8">
          <DocumentTextIcon class="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
          <p class="mt-2 text-sm sm:text-base text-gray-500">
            {{ clientStore.hasPermission('view-invoices') ? 'Aucune facture pour ce client' : 'Permission insuffisante pour voir les factures' }}
          </p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { DocumentTextIcon } from '@heroicons/vue/24/outline';
  import { formatDate } from '../../utils/date';
  import { useClientStore } from '../../stores/clients';
  import type { Client, Invoice } from '../../types/client';

  const clientStore = useClientStore();

  defineProps<{
    client: Client;
    invoices: Invoice[];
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

  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500;
  }
  </style>