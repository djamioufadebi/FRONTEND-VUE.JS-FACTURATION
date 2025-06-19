<!-- <template>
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

const route = useRoute()
const invoiceStore = useInvoiceStore()
const showEmailModal = ref(false)

const invoice = computed(() => invoiceStore.currentInvoice)

onMounted(async () => {
  const invoiceId = parseInt(route.params.id as string)
  await invoiceStore.fetchInvoice(invoiceId)
})

const downloadPDF = async () => {
  if (!invoice.value) return
  const pdfBlob = await invoiceStore.generatePDF(invoice.value.id)
  if (pdfBlob) {
    const url = window.URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoice.value.invoice_number}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  }
}

const handleSendEmail = async ({ recipients, message }: { recipients: string[], message?: string }) => {
  if (!invoice.value) return
  const result = await invoiceStore.sendInvoiceByEmail(invoice.value.id, recipients, message)
  if (result) {
    showEmailModal.value = false
    alert('Facture envoyée avec succès!')
  }
}

const markAsSent = async () => {
  if (!invoice.value) return
  await invoiceStore.updateInvoice(invoice.value.id, { status: 'sent' })
}

const markAsPaid = async () => {
  if (!invoice.value) return
  await invoiceStore.updateInvoice(invoice.value.id, { status: 'paid' })
}
</script> -->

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
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Historique des Actions</h3>
      </div>
      <div class="card-body">
        <InvoiceHistory :invoice-id="invoice.id" />
      </div>
    </div>
    <div class="card">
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
    </div>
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
import { useAuthStore } from '../../stores/auth'

const route = useRoute()
const invoiceStore = useInvoiceStore()
const showEmailModal = ref(false)

const invoice = computed(() => invoiceStore.currentInvoice)

onMounted(async () => {
  const invoiceId = parseInt(route.params.id as string)
  await invoiceStore.fetchInvoice(invoiceId)
})

const downloadPDF = async () => {
  if (!invoice.value) return
  try {
    const response = await fetch(`/api/v1/invoices/${invoice.value.id}/pdf`, {
      headers: { Authorization: `Bearer ${useAuthStore().token}` },
    })
    if (!response.ok) throw new Error('Erreur lors de la génération du PDF')
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoice.value.invoice_number}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Erreur:', error)
    alert('Une erreur est survenue lors du téléchargement du PDF.')
  }
}

const handleSendEmail = async ({ recipients, message }: { recipients: string[], message?: string }) => {
  if (!invoice.value) return
  try {
    const response = await fetch(`/api/v1/invoices/${invoice.value.id}/send-email`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${useAuthStore().token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ recipient_type: 'client', recipients }),
    })
    if (response.ok) {
      showEmailModal.value = false
      alert('Facture envoyée avec succès!')
    } else {
      throw new Error('Échec de l’envoi de l’email.')
    }
  } catch (error) {
    console.error('Erreur:', error)
    alert('Une erreur est survenue lors de l’envoi de l’email.')
  }
}

const exportReport = async (format: string) => {
  const url = `/api/v1/reports/export/${format}`
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${useAuthStore().token}` },
    })
    if (!response.ok) throw new Error(`Échec de l’exportation en ${format.toUpperCase()}`)
    const blob = await response.blob()
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = `rapport-${format}-${new Date().toISOString().split('T')[0]}.${format}`
    link.click()
    window.URL.revokeObjectURL(link.href)
  } catch (error) {
    console.error('Erreur:', error)
    alert(`Une erreur est survenue lors de l’exportation en ${format.toUpperCase()}.`)
  }
}

const markAsSent = async () => {
  if (!invoice.value) return
  await invoiceStore.updateInvoice(invoice.value.id, { status: 'sent' })
}

const markAsPaid = async () => {
  if (!invoice.value) return
  await invoiceStore.updateInvoice(invoice.value.id, { status: 'paid' })
}
</script>