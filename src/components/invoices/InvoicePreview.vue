<template>
  <div class="card">
    <div class="card-body">
      <div class="bg-white p-6 border rounded-lg shadow-lg">
        <!-- Invoice Header -->
        <div class="flex justify-between items-center mb-8 border-b-2 border-gray-200 pb-4">
          <div class="text-center">
            <h2 class="text-4xl font-bold text-primary-600">PL</h2>
            <p class="text-gray-500 text-sm">Plateforme de facturation</p>
          </div>
          <div class="text-right">
            <h3 class="text-3xl font-semibold text-gray-800">FACTURE</h3>
            <p class="text-gray-600 text-lg">{{ invoice.invoice_number || 'N/A' }}</p>
          </div>
        </div>
        <!-- Client & Dates -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 border-b border-gray-100 pb-6">
          <div class="text-start space-y-4">
            <h4 class="text-lg font-semibold text-gray-800">Facturé à :</h4>
            <div class="text-gray-700 space-y-2">
              <div class="flex items-center">
                <span class="text-gray-500 w-30 font-medium text-right mr-4">Client :</span>
                <p class="font-medium">{{ invoice.client?.name || 'Non spécifié' }}</p>
              </div>
              <div class="flex items-center">
                <span class="text-gray-500 w-30 font-medium text-right mr-4">Email :</span>
                <p class="font-medium">{{ invoice.client?.email || 'N/A' }}</p>
              </div>
              <div class="flex items-center">
                <span class="text-gray-500 w-30 font-medium text-right mr-4">Téléphone :</span>
                <p class="font-medium">{{ invoice.client?.phone || 'N/A' }}</p>
              </div>
            </div>
          </div>
          <div class="text-right space-y-4">
            <h4 class="text-lg font-semibold text-gray-800"></h4>
            <div class="flex justify-end">
              <span class="text-gray-500 w-40 font-medium text-right mr-4">Date d'émission :</span>
              <span class="text-gray-800">{{ (invoice.issue_date) || 'N/A' }}</span>
            </div>
            <div class="flex justify-end">
              <span class="text-gray-500 w-40 font-medium text-right mr-4">Date d'échéance :</span>
              <span class="text-gray-800">{{ (invoice.due_date) || 'N/A' }}</span>
            </div>
            <div class="flex justify-end">
              <span class="text-gray-500 w-40 font-medium text-right mr-4">Province :</span>
              <span class="text-gray-800">{{ invoice.client?.city || 'N/A' }}</span>
            </div>
          </div>
        </div>
        <!-- Invoice Lines -->
        <div class="mb-8 overflow-x-auto">
          <table class="w-full border-collapse" v-if="invoice.lines?.length">
            <thead class="bg-gray-50">
              <tr>
                <th class="py-3 px-4 text-left font-semibold text-gray-700 border-b border-gray-200">Date From</th>
                <th class="py-3 px-4 text-left font-semibold text-gray-700 border-b border-gray-200">Date To</th>
                <th class="py-3 px-4 text-center font-semibold text-gray-700 border-b border-gray-200">Hours/Days</th>
                <th class="py-3 px-4 text-right font-semibold text-gray-700 border-b border-gray-200">Rate</th>
                <th class="py-3 px-4 text-right font-semibold text-gray-700 border-b border-gray-200">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(line, index) in invoice.lines" :key="line.id" :class="[index % 2 === 0 ? 'bg-gray-50' : '', 'border-b border-gray-200 hover:bg-gray-100']">
                <td class="py-3 px-4 text-gray-800">{{ formatDate(line.date_from) || 'N/A' }}</td>
                <td class="py-3 px-4 text-gray-800">{{ formatDate(line.date_to) || 'N/A' }}</td>
                <td class="py-3 px-4 text-center text-gray-800">{{ line.quantity || 0 }}</td>
                <td class="py-3 px-4 text-right text-gray-800">{{ formatCurrency(line.unit_price || invoice.client?.hourly_rate || 0) }}</td>
                <td class="py-3 px-4 text-right text-gray-800">{{ formatCurrency(line.total_amount || 0) }}</td>
              </tr>
            </tbody>
          </table>
          <p v-else class="text-red-500 text-sm">Aucune ligne de facture à afficher.</p>
        </div>
        <!-- Totals -->
        <div class="flex justify-end">
          <div class="w-80 space-y-4">
            <div class="flex justify-between text-gray-700">
              <span>Subtotal :</span>
              <span class="font-medium">{{ formatCurrency(invoice.total_ht) || '0.00' }} CAD</span>
            </div>
            <div class="flex justify-between text-gray-700">
              <span>TPS (5%) :</span>
              <span class="font-medium">{{ formatCurrency(calculatedTPS) }} CAD</span>
            </div>
            <div class="flex justify-between text-gray-700">
              <span>TVQ (9.975%) :</span>
              <span class="font-medium">{{ formatCurrency(calculatedTVQ) }} CAD</span>
            </div>
            <div class="flex justify-between text-gray-700 font-semibold">
              <span>Total Amount :</span>
              <span class="font-bold text-lg text-gray-900">{{ formatCurrency(invoice.total_ttc || calculatedTotalTTC) }} CAD</span>
            </div>
          </div>
        </div>
        <!-- Notes -->
        <div v-if="invoice.notes" class="mt-8 pt-4 border-t border-gray-100">
          <h4 class="text-lg font-semibold text-gray-800 mb-2">Notes :</h4>
          <p class="text-gray-700 pl-4">{{ invoice.notes || 'Aucune note' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from 'vue'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

// Définir les props avec un typage explicite
const props = defineProps<{
  invoice: {
    invoice_number?: string
    client?: { name?: string; email?: string; phone?: string; city?: string; hourly_rate?: number }
    issue_date?: string
    due_date?: string
    lines?: { id?: number; date_from?: string; date_to?: string; quantity?: number; unit_price?: number; total_amount?: number }[]
    total_ht?: number
    taxes?: { name: string; rate: number; amount: number }[]
    total_ttc?: number
    notes?: string
  }
}>()

// Extraire invoice à partir des props
const { invoice } = props

const formatDate = (date?: string) => {
  return date ? format(parseISO(date), "dd-MMM-yy", { locale: fr }) : 'N/A'
}

const formatCurrency = (amount?: number) => {
  return amount ? new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount) : '0.00 CAD'
}

const calculatedSubtotal = computed(() => {
  return (invoice.lines || []).reduce((sum, line) => sum + (line.total_amount || 0), 0)
})

const calculatedTPS = computed(() => {
  return calculatedSubtotal.value * 0.05
})

const calculatedTVQ = computed(() => {
  return calculatedSubtotal.value * 0.09975
})

const calculatedTotalTTC = computed(() => {
  return calculatedSubtotal.value + calculatedTPS.value + calculatedTVQ.value
})
</script>

<style scoped>
.card {
  @apply bg-white rounded-lg overflow-hidden;
}
.card-body {
  @apply p-4;
}
table {
  @apply min-w-full;
}
th, td {
  @apply border border-gray-200;
}
th {
  @apply uppercase text-sm;
}
td {
  @apply align-middle;
}
/* Styles additionnels */
thead th {
  @apply bg-gray-100;
}
tr:hover {
  @apply bg-gray-50;
}
</style>