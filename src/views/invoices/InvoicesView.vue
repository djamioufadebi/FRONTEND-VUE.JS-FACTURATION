<template>
  <div class="space-y-6 p-4 sm:p-6">
    <InvoiceHeader />
    <InvoiceList
      :invoices="invoices.data"
      :loading="invoiceStore.loading"
      :clients="clientStore.clients"
      :users="userStore.users"
      v-model:search-query="searchQuery"
      v-model:status-filter="statusFilter"
      v-model:period-filter="periodFilter"
      v-model:client-id="clientId"
      v-model:date-from="dateFrom"
      v-model:due-date="dueDate"
      v-model:user-id="userId"
      :current-page="invoiceStore.currentPage"
      :last-page="invoices.meta.last_page"
      :total="invoices.meta.total"
      @download-pdf="downloadPDF"
      @delete-invoice="deleteInvoice"
      @update-page="updatePage"
    />
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useInvoiceStore } from '../../stores/invoices'
import { useClientStore } from '../../stores/clients'
import { useUserStore } from '../../stores/users'
import type { Invoice } from '../../stores/invoices'
import InvoiceHeader from '../../components/invoices/InvoiceHeader.vue'
import InvoiceList from '../../components/invoices/InvoiceList.vue'

const invoiceStore = useInvoiceStore()
const clientStore = useClientStore()
const userStore = useUserStore()

const searchQuery = ref('')
const statusFilter = ref('')
const periodFilter = ref('')
const clientId = ref<number | null>(null)
const dateFrom = ref<string | null>(null)
const dueDate = ref<string | null>(null)
const userId = ref<number | null>(null)

const invoices = computed(() => invoiceStore.invoices)

const downloadPDF = async (invoiceId: number) => {
  const pdfBlob = await invoiceStore.generatePDF(invoiceId)
  if (pdfBlob) {
    const url = window.URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoices.value.data.find(i => i.id === invoiceId)?.invoice_number || 'unknown'}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  }
}

const deleteInvoice = async (invoice: Invoice) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer la facture "${invoice.invoice_number}" ?`)) {
    await invoiceStore.deleteInvoice(invoice.id)
    await fetchInvoices()
  }
}

const updatePage = (page: number) => {
  invoiceStore.currentPage = page
  fetchInvoices()
}

const fetchInvoices = async () => {
  console.log('Fetching invoices with filters:', {
    search_query: searchQuery.value,
    status_filter: statusFilter.value,
    client_id: clientId.value,
    date_from: dateFrom.value,
    due_date: dueDate.value,
    page: invoiceStore.currentPage,
    period_filter: periodFilter.value
  })
  await invoiceStore.fetchInvoices({
    search_query: searchQuery.value || undefined,
    status_filter: statusFilter.value || undefined,
    client_id: clientId.value,
    date_from: dateFrom.value,
    due_date: dueDate.value,
    page: invoiceStore.currentPage,
    period_filter: periodFilter.value || undefined
  })
}

// Synchronisation des filtres
watch(
  [searchQuery, statusFilter, periodFilter, clientId, dateFrom, dueDate],
  () => {
    invoiceStore.currentPage = 1
    fetchInvoices()
  },
  { immediate: true, deep: true }
)

onMounted(async () => {
  await Promise.all([clientStore.fetchClients(), userStore.fetchUsers()])
  await fetchInvoices()
})
</script>

