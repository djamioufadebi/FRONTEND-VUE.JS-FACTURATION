<!-- <template>
  <div class="card">
    <div class="card-body">
      <div class="bg-white p-6 border rounded-lg shadow-sm">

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

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <h4 class="font-semibold text-gray-900 mb-2">Facturé à:</h4>
            <div class="text-gray-700 space-y-1">
                <div class="flex justify-start">
                    <span class="text-gray-600 text-bold me-5">Client :</span>
                    <p class="font-medium">{{ invoice.client?.name }}</p>
                </div>
                <div class="flex justify-start">
                    <span class="text-gray-600 text-bold me-5">Email :</span>
                    <p class="font-medium">{{ invoice.client?.email }}</p>
                </div>
                <div class="flex justify-start">
                    <span class="text-gray-600 text-bold me-5">Phone :</span>
                    <p class="font-medium">{{ invoice.client?.phone }}</p>
                </div>

            </div>
          </div>
          <div class="text-right">
            <div class="space-y-2">

              <div class="flex justify-start">
                <span class="text-gray-600 me-10">Date d'émission:</span>
                <span class="text-gray-900">{{ formatDate(invoice.issue_date) }}</span>
              </div>

              <div class="flex justify-start">
                <span class="text-gray-600 me-10">Date d'échéance:</span>
                <span class="text-gray-900">{{ formatDate(invoice.due_date) }}</span>
              </div>

              <div class="flex justify-start">
                <span class="text-gray-600 me-10">Province :</span>
                <span class="text-gray-900">{{ invoice.client?.city}}</span>
              </div>

            </div>
          </div>
        </div>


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
                <td class="py-3 px-4 text-right text-gray-900">{{ line.unit_price }}</td>
                <td class="py-3 px-4 text-right text-gray-900">{{ line.total_amount}}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex justify-end">
          <div class="w-72 space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-600">Sous-total (HT):</span>
              <span class="text-gray-900">{{ invoice.total_ht }}</span>
            </div>
            <div v-for="tax in invoice.taxes" :key="tax.name" class="flex justify-between">
              <span class="text-gray-600">{{ tax.name }} ({{ (tax.rate * 100).toFixed(1) }}%):</span>
              <span class="text-gray-900">{{ tax.amount }}</span>
            </div>
            <div class="border-t pt-2 mt-2">
              <div class="flex justify-between font-bold text-lg">
                <span class="text-gray-900">Total (TTC):</span>
                <span class="text-gray-900">{{ invoice.total_ttc }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="invoice.notes" class="mt-6 pt-4 border-t">
          <h4 class="font-semibold text-gray-900 mb-2">Notes:</h4>
          <p class="text-gray-700">{{ invoice.notes }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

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
</script> -->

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
          <table class="w-full border-collapse">
            <thead class="bg-gray-50">
              <tr>
                <th class="py-3 px-4 text-left font-semibold text-gray-700 border-b border-gray-200">Description</th>
                <th class="py-3 px-4 text-center font-semibold text-gray-700 border-b border-gray-200">Quantité</th>
                <th class="py-3 px-4 text-right font-semibold text-gray-700 border-b border-gray-200">Prix unitaire</th>
                <th class="py-3 px-4 text-right font-semibold text-gray-700 border-b border-gray-200">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(line, index) in invoice.lines" :key="line.id" :class="[index % 2 === 0 ? 'bg-gray-50' : '', 'border-b border-gray-200 hover:bg-gray-100']">
                <td class="py-3 px-4 text-gray-800">{{ line.description || 'N/A' }}</td>
                <td class="py-3 px-4 text-center text-gray-800">{{ line.quantity || 0 }}</td>
                <td class="py-3 px-4 text-right text-gray-800">{{ (line.unit_price) || '0.00' }}</td>
                <td class="py-3 px-4 text-right text-gray-800">{{ (line.total_amount) || '0.00' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totals -->
        <div class="flex justify-end">
          <div class="w-80 space-y-3">
            <div class="flex justify-between">
              <span class="text-gray-600 font-medium">Sous-total (HT) :</span>
              <span class="text-gray-900 font-medium">{{ (invoice.total_ht) || '0.00' }}</span>
            </div>
            <div v-for="tax in invoice.taxes" :key="tax.name" class="flex justify-between">
              <span class="text-gray-600 font-medium">{{ tax.name }} ({{ (tax.rate * 100).toFixed(1) }}%) :</span>
              <span class="text-gray-900 font-medium">{{ (tax.amount) || '0.00' }}</span>
            </div>
            <div class="border-t-2 border-gray-200 pt-4 mt-4">
              <div class="flex justify-between text-xl font-bold text-gray-900">
                <span>Total (TTC) :</span>
                <span>{{ (invoice.total_ttc) || '0.00' }}</span>
              </div>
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
import { defineProps } from 'vue'

defineProps<{
  invoice: {
    invoice_number?: string
    client?: { name?: string; email?: string; phone?: string; city?: string }
    issue_date?: string
    due_date?: string
    lines?: { id?: number; description?: string; quantity?: number; unit_price?: number; total_amount?: number }[]
    total_ht?: number
    taxes?: { name: string; rate: number; amount: number }[]
    total_ttc?: number
    notes?: string
  }
}>()



const formatCurrency = (amount: number) => {
  return amount ? new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2
  }).format(amount) : '0.00'
}
</script>