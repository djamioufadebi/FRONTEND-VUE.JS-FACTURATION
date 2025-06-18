<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg sm:text-xl font-medium text-gray-900">
        Liste des factures ({{ invoices.length }})
      </h3>
    </div>
    <div v-if="loading" class="card-body">
      <div class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600">Chargement...</span>
      </div>
    </div>
    <div v-else-if="invoices.length === 0" class="card-body">
      <div class="text-center py-8">
        <DocumentTextIcon class="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
        <p class="mt-2 text-lg sm:text-xl text-gray-900">Aucune facture trouvée</p>
        <p class="text-gray-500">Créez votre première facture pour commencer</p>
        <router-link to="/invoices/create" class="mt-4 btn-primary">
          Créer une facture
        </router-link>
      </div>
    </div>
    <div v-else class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Facture
            </th>
            <th class="px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Client
            </th>
            <th class="px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
            <th class="px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Montant
            </th>
            <th class="px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Statut
            </th>
            <th class="px-6 py-3 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="invoice in invoices" :key="invoice.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm sm:text-base font-medium text-gray-900">{{ invoice.invoice_number }}</div>
              <div class="text-sm sm:text-base text-gray-500">Échéance: {{ formatDate(invoice.due_date) }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm sm:text-base text-gray-900">{{ invoice.client?.name }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm sm:text-base text-gray-500">
              {{ formatDate(invoice.issue_date) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm sm:text-base font-medium text-gray-900">{{ formatCurrency(invoice.total_ttc || 0) }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-medium"
                    :class="getStatusClass(invoice.status)">
                {{ getStatusLabel(invoice.status) }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm sm:text-base font-medium">
              <div class="flex items-center justify-end space-x-2 sm:space-x-4">
                <router-link 
                  :to="`/invoices/${invoice.id}`"
                  class="text-primary-600 hover:text-primary-900"
                >
                  Voir
                </router-link>
                <button
                  @click="$emit('download-pdf', invoice)"
                  class="text-green-600 hover:text-green-900"
                >
                  PDF
                </button>
                <button
                  @click="$emit('delete-invoice', invoice)"
                  class="text-red-600 hover:text-red-900"
                >
                  Supprimer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineProps, defineEmits } from 'vue'
import { DocumentTextIcon } from '@heroicons/vue/24/outline'
import type { Invoice } from '../../stores/invoices'

const props = defineProps<{
  invoices: Invoice[]
  loading: boolean
}>()

const emit = defineEmits(['download-pdf', 'delete-invoice'])

const loading = computed(() => props.loading)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    sent: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    overdue: 'Échue'
  }
  return labels[status as keyof typeof labels] || status
}
</script>