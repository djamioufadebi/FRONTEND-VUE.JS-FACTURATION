<template>
  <div class="space-y-6 p-4 sm:p-6">
    <InvoiceHeader />
    <InvoiceList
      :invoices="invoices.data"
      :loading="invoiceStore.loading"
      :clients="clientStore.clients"
      :users="userStore.users"
      :filters="filters"
      :current-page="invoiceStore.currentPage"
      :last-page="invoices.meta.last_page"
      :total="invoices.meta.total"
      @download-pdf="downloadPDF"
      @delete-invoice="deleteInvoice"
      @update-page="updatePage"
      @update-filters="updateFilters"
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

const filters = ref({
  search_query: '' as string | undefined,
  status_filter: '' as string | undefined,
  period_filter: '' as string | undefined,
  client_id: null as number | null,
  date_from: null as string | null,
  due_date: null as string | null,
  user_id: null as number | null
})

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

const updateFilters = (newFilters: Partial<typeof filters.value>) => {
  filters.value = { ...filters.value, ...newFilters }
  invoiceStore.currentPage = 1
  fetchInvoices()
}

const fetchInvoices = async () => {
  console.log('Fetching invoices with filters:', filters.value)
  await invoiceStore.fetchInvoices(filters.value)
}

watch(filters, () => {
  invoiceStore.currentPage = 1
  fetchInvoices()
}, { deep: true })

onMounted(async () => {
  await Promise.all([clientStore.fetchClients(), userStore.fetchUsers()])
  await fetchInvoices()
})
</script>