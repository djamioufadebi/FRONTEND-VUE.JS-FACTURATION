<template>
  <div class="card max-w-4xl mx-auto mt-6">
    <div class="card-body">
      <div class="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
        <!-- Invoice Header -->
        <div class="flex justify-between items-start mb-6 border-b-2 border-gray-200 pb-4">
          <div>
            <h2 class="text-3xl font-bold text-blue-600">PL</h2>
            <p class="text-gray-500 text-sm">Plateforme de facturation</p>
          </div>
          <div class="text-right">
            <h3 class="text-xl font-semibold text-gray-800">FACTURE</h3>
            <p class="text-gray-600"><strong>N° :</strong> {{ invoice.invoice_number || 'janu-25' }}</p>
            <p class="text-gray-600"><strong>Date :</strong> {{ formatDate(invoice.issue_date) || '31-Jan-25' }}</p>
            <p v-if="!invoice.lines?.length" class="text-red-500 text-sm">Aucune ligne de facture disponible.</p>
          </div>
        </div>

        <!-- Client and Seller Information -->
        <div class="flex justify-between items-start border-b-2 border-gray-200 pb-4 mb-6 space-y-2">
          <div>
            <h4 class="text-lg font-semibold text-gray-800">Facturé à :</h4>
            <div class="text-gray-700 space-y-1">
              <p><span class="font-bold text-gray-600">Client :</span> {{ invoice.client?.name || 'Client' }}</p>
              <p><span class="font-bold text-gray-600">Adresse :</span> {{ invoice.client?.address || 'Address' }}</p>
              <p><span class="font-bold text-gray-600">Téléphone :</span> {{ invoice.client?.phone || 'Phone' }}</p>
              <p><span class="font-bold text-gray-600">À l’attention de :</span> {{ invoice.client?.attention || 'Accounts Payable' }}</p>
              <p><span class="font-bold text-gray-600">Envoyer par email à :</span> {{ invoice.client?.email || 'client email' }}</p>
            </div>
          </div>
          <div>
            <h4 class="text-lg font-semibold text-gray-800">Générée par :</h4>
            <div class="text-gray-700 space-y-1">
              <p><span class="font-bold text-gray-600">Province :</span> {{ invoice.client?.city || 'Province of Work' }}</p>
              <p><strong>Entreprise :</strong> PL Facturation</p>
              <p><strong>Adresse :</strong> 123 Rue Exemple, Ville, Province</p>
              <p><strong>Email :</strong> contact@plfacturation.com</p>
              <p><strong>Téléphone :</strong> +1 123-456-7890</p>
            </div>
          </div>
        </div>

        <!-- Period -->
        <div class="mb-6">
          <h4 class="text-lg font-semibold text-gray-800">Période :</h4>
          <div class="text-gray-700 space-x-2">
            <span>Du :</span> <span class="font-medium">{{ invoice.period_start || '1-Jan-25' }}</span>
            <span>Au :</span> <span class="font-medium">{{  invoice.period_end || '31-Jan-25' }}</span>
          </div>
        </div>

        <!-- Invoice Lines -->
        <div class="mb-6 overflow-x-auto">
          <table class="w-full border-collapse" v-if="invoice.lines?.length">
            <thead class="bg-gray-50">
              <tr>
                <th class="py-2 px-4 text-left font-semibold text-gray-700 border-b border-gray-200">Date Début</th>
                <th class="py-2 px-4 text-left font-semibold text-gray-700 border-b border-gray-200">Date Fin</th>
                <th class="py-2 px-4 text-center font-semibold text-gray-700 border-b border-gray-200">Heures/Jours</th>
                <th class="py-2 px-4 text-right font-semibold text-gray-700 border-b border-gray-200">Taux</th>
                <th class="py-2 px-4 text-right font-semibold text-gray-700 border-b border-gray-200">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="line in invoice.lines" :key="line.id" class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                <td class="py-2 px-4 text-gray-800">{{ (line.date_from) || 'N/A' }}</td>
                <td class="py-2 px-4 text-gray-800">{{ (line.date_to) || 'N/A' }}</td>
                <td class="py-2 px-4 text-center text-gray-800">{{ line.quantity || 0 }}</td>
                <!-- line.rate || -->
                <td class="py-2 px-4 text-right text-gray-800">{{ formatCurrency( invoice.client?.hourly_rate) }}</td>
                <td class="py-2 px-4 text-right text-gray-800">{{ formatCurrency(line.total_amount) }}</td>
              </tr>
            </tbody>
          </table>
          <p v-else class="text-red-500 text-sm">Aucune ligne de facture à afficher.</p>
        </div>

        <!-- Totals -->
        <div class="flex justify-end">
          <div class="w-80 space-y-4">
            <div class="flex justify-between text-gray-700">
              <span>Sous-total HT :</span>
              <span class="font-medium">{{ formatCurrency(invoice.total_ht ) }} CAD</span>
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
              <span>Total TTC :</span>
              <span class="font-bold text-lg text-gray-900">{{ formatCurrency(invoice.total_ttc || calculatedTotalTTC) }} CAD</span>
            </div>
          </div>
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
    total_ttc?: number
    total_ht?: number
    period_start?: string
    period_end?: string
    notes?: string
    total_hours?: number
    issue_date?: string
    client?: { name?: string; address?: string; phone?: string; hourly_rate?: number; attention?: string; email?: string; city?: string }
    period?: { from?: string; to?: string }
    lines?: { id?: number; date_from?: string; date_to?: string; hours?: number | string; quantity?: number; rate?: number | string; total_amount?: number }[]
  }
}>()
/* const props = defineProps<{
  invoice: {
    invoice_number?: string
    total_ttc?: number
    total_ht?: number
    period_start?: string
    period_end?: string
    notes?: string
    total_hours?: number
    issue_date?: string
    client?: { name?: string; address?: string; phone?: string; hourly_rate?: number; attention?: string; email?: string; city?: string }
    period?: { from?: string; to?: string }
    lines?: { id?: number; date_from?: string; date_to?: string; hours?: number; quantity?: number; rate?: number; total_amount?: number }[]
  }
}>() */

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