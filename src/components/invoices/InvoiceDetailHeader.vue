<template>
  <div class="flex items-center justify-between mb-8">
    <div>
      <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Facture {{ invoice.invoice_number }}</h1>
      <p class="text-gray-500 text-lg mt-1">{{ invoice.client?.name }}</p>
    </div>
    <div class="flex items-center space-x-4">
      <span
        class="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm border"
        :class="getStatusClass(invoice.status)"
      >
        {{ getStatusLabel(invoice.status) }}
      </span>
      
      <button
        @click="downloadPDF"
        class="inline-flex items-center px-4 py-2 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        <ArrowDownTrayIcon class="h-5 w-5 mr-2 text-blue-600" /> PDF
      </button>
      <button
        @click="showEmailModal"
        class="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        <EnvelopeIcon class="h-5 w-5 mr-2 text-white" /> Envoyer
      </button>
      <button v-if="isAutomatique"
        @click="updateAutomaticInvoice(invoice)"
        class="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      > Actualiser
      </button>
      <button
        v-if="isSpontaneous"
        @click="openUpdateModal(invoice)"
        class="inline-flex items-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Modifier
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { ArrowDownTrayIcon, EnvelopeIcon } from '@heroicons/vue/24/outline'
import { useToastStore } from "../../stores/toast";
import { useInvoiceStore } from "../../stores/invoices";

defineProps<{
  invoice: any
  isSpontaneous: boolean
  isAutomatique: boolean
}>()

const emit = defineEmits(['download-pdf', 'show-email-modal', 'open-update-modal'])

const downloadPDF = () => emit('download-pdf')
const showEmailModal = () => emit('show-email-modal')

const toastStore = useToastStore();
const invoicesStore = useInvoiceStore();

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800 border-gray-300',
    sent: 'bg-blue-100 text-blue-800 border-blue-300',
    paid: 'bg-green-100 text-green-800 border-green-300',
    overdue: 'bg-red-100 text-red-800 border-red-300'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const openUpdateModal = (invoice: any) => {
  emit('open-update-modal', invoice)
}

const updateAutomaticInvoice = async (invoice: any) => {
    if (invoice.spontaneous) {
        toastStore.showToast('Impossible de mettre à jour une facture spontanée via cette action.', 'error');
        return;
    }

    try {
        await invoicesStore.updateAutomaticInvoice(invoice.id, {
            client_id: invoice.client_id,
            invoice_date: invoice.invoice_date,
            due_date: invoice.due_date,
            period_start: invoice.period_start,
            period_end: invoice.period_end,
            include_taxes: invoice.total_ttc !== invoice.total_ht,
        });
        toastStore.showToast('Facture mise à jour avec succès', 'success');
        // La vue parente se chargera de rafraîchir les données si nécessaire
    } catch (error) {
        toastStore.showToast(invoicesStore.error || 'Erreur lors de la mise à jour de la facture', 'error');
        console.error('Erreur lors de la mise à jour de la facture:', error);
    }
};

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