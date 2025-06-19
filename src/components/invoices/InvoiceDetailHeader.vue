<template>
  <div class="flex items-center justify-between mb-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Facture {{ invoice.invoice_number }}</h1>
      <p class="text-gray-600">{{ invoice.client?.name }}</p>
    </div>
    <div class="flex items-center space-x-4">
      <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
            :class="getStatusClass(invoice.status)">
        {{ getStatusLabel(invoice.status) }}
      </span>
      <button @click="downloadPDF" class="btn-secondary">
        <ArrowDownTrayIcon class="h-5 w-5 mr-2" /> Télécharger PDF
      </button>
      <button @click="showEmailModal" class="btn-primary">
        <EnvelopeIcon class="h-5 w-5 mr-2" /> Envoyer par email
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { ArrowDownTrayIcon, EnvelopeIcon } from '@heroicons/vue/24/outline'

defineProps<{
  invoice: any
}>()

const emit = defineEmits(['download-pdf', 'show-email-modal'])

const downloadPDF = () => emit('download-pdf')
const showEmailModal = () => emit('show-email-modal')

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