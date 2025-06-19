<template>
  <div v-if="invoiceStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="invoice" class="space-y-6">
    <InvoiceDetailHeader
      :invoice="invoice"
      @download-pdf="downloadPDF"
      @show-email-modal="showEmailModal = true"
    />
    <InvoicePreview :invoice="invoice" />
    <InvoiceActions
      :invoice="invoice"
      @mark-as-sent="markAsSent"
      @mark-as-paid="markAsPaid"
    />
    <!-- <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Historique des Actions</h3>
      </div>
      <div class="card-body">
        <InvoiceHistory :invoice-id="invoice.id" />
      </div>
    </div> -->
    <!-- <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Exporter un Rapport</h3>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button @click="exportReport('pdf')" class="btn-primary">
            Exporter en PDF
          </button>
          <button @click="exportReport('excel')" class="btn-secondary">
            Exporter en Excel
          </button>
        </div>
      </div>
    </div> -->
    <EmailModal
      v-if="showEmailModal"
      :show="showEmailModal"
      :loading="invoiceStore.loading"
      :default-email="invoice.client?.email"
      @send-email="handleSendEmail"
      @close="showEmailModal = false"
    />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">Facture introuvable</p>
    <router-link to="/invoices" class="mt-4 btn-primary">
      Retour aux factures
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useInvoiceStore } from '../../stores/invoices'
import InvoiceDetailHeader from '../../components/invoices/InvoiceDetailHeader.vue'
import InvoicePreview from '../../components/invoices/InvoicePreview.vue'
import InvoiceActions from '../../components/invoices/InvoiceActions.vue'
import EmailModal from '../../components/invoices/EmailModal.vue'
import InvoiceHistory from '../../components/invoices/InvoiceHistory.vue'

const route = useRoute()
const invoiceStore = useInvoiceStore()
const showEmailModal = ref(false)

const invoice = computed(() => invoiceStore.currentInvoice)

onMounted(async () => {
  const invoiceId = parseInt(route.params.id as string)
  await invoiceStore.fetchInvoice(invoiceId)
})

const downloadPDF = async () => {
  const blob = await invoiceStore.downloadPDF(invoice.value?.id || 0)
  if (blob) {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoice.value?.invoice_number}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  } else if (invoiceStore.error) {
    alert(invoiceStore.error)
  }
}

const handleSendEmail = async () => {
  // La logique est maintenant gérée dans EmailModal
}

const exportReport = async (format: string) => {
  const blob = await invoiceStore.exportReport(format)
  if (blob) {
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = `rapport-${format}-${new Date().toISOString().split('T')[0]}.${format}`
    link.click()
    window.URL.revokeObjectURL(link.href)
  } else if (invoiceStore.error) {
    alert(invoiceStore.error)
  }
}

const markAsSent = async () => {
  const success = await invoiceStore.markAsSent(invoice.value?.id || 0)
  if (!success && invoiceStore.error) alert(invoiceStore.error)
}

const markAsPaid = async () => {
  const success = await invoiceStore.markAsPaid(invoice.value?.id || 0)
  if (!success && invoiceStore.error) alert(invoiceStore.error)
}
</script>

