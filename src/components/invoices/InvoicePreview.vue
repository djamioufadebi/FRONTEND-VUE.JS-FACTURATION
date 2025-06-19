<template>
  <div class="card">
    <div class="card-body">
      <div class="bg-white p-6 border rounded-lg shadow-sm">
        <!-- Invoice Header -->
        <div class="flex justify-between items-start mb-6 border-b pb-4">
          <div>
            <h2 class="text-3xl font-bold text-primary-600">PL</h2>
            <p class="text-gray-600">Plateforme de facturation</p>
          </div>
          <div class="text-right">
            <h3 class="text-2xl font-bold text-gray-900">FACTURE</h3>
            <p class="text-gray-600">{{ invoice.invoice_number }}</p>
          </div>
        </div>

        <!-- Client & Dates -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h4 class="font-semibold text-gray-900 mb-2">Facturé à:</h4>
            <div class="text-gray-700 space-y-1">
              <p class="font-medium">{{ invoice.client?.name }}</p>
              <p>{{ invoice.client?.email }}</p>
              <p>{{ invoice.client?.phone }}</p>
            </div>
          </div>
          <div class="text-right">
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Date d'émission:</span>
                <span class="text-gray-900">{{ formatDate(invoice.issue_date) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">Date d'échéance:</span>
                <span class="text-gray-900">{{ formatDate(invoice.due_date) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Items Table -->
        <div class="mb-6 overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="py-3 px-4 text-left font-semibold text-gray-900">Description</th>
                <th class="py-3 px-4 text-center font-semibold text-gray-900">Quantité</th>
                <th class="py-3 px-4 text-right font-semibold text-gray-900">Prix unitaire</th>
                <th class="py-3 px-4 text-right font-semibold text-gray-900">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="line in invoice.lines" :key="line.id" class="border-t">
                <td class="py-3 px-4 text-gray-900">{{ line.description }}</td>
                <td class="py-3 px-4 text-center text-gray-900">{{ line.quantity }}</td>
                <td class="py-3 px-4 text-right text-gray-900">{{ formatCurrency(line.unit_price) }}</td>
                <td class="py-3 px-4 text-right text-gray-900">{{ formatCurrency(line.total_amount) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totals -->
        <div class="flex justify-end">
          <div class="w-72 space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-600">Sous-total (HT):</span>
              <span class="text-gray-900">{{ formatCurrency(invoice.total_ht) }}</span>
            </div>
            <div v-for="tax in invoice.taxes" :key="tax.name" class="flex justify-between">
              <span class="text-gray-600">{{ tax.name }} ({{ (tax.rate * 100).toFixed(1) }}%):</span>
              <span class="text-gray-900">{{ formatCurrency(tax.amount) }}</span>
            </div>
            <div class="border-t pt-2 mt-2">
              <div class="flex justify-between font-bold text-lg">
                <span class="text-gray-900">Total (TTC):</span>
                <span class="text-gray-900">{{ formatCurrency(invoice.total_ttc) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Notes -->
        <div v-if="invoice.notes" class="mt-6 pt-4 border-t">
          <h4 class="font-semibold text-gray-900 mb-2">Notes:</h4>
          <p class="text-gray-700">{{ invoice.notes }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from 'vue'

defineProps<{
  invoice: any
}>()

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}
</script>