<template>
  <div class="space-y-6 p-4 sm:p-6">
    <InvoiceHeader />
    <InvoiceFilters
      v-model:search-query="searchQuery"
      v-model:status-filter="statusFilter"
      v-model:period-filter="periodFilter"
      v-model:client-id="clientId"
      v-model:date-from="dateFrom"
      v-model:due-date="dueDate"
      v-model:user-id="userId"
    />
    <InvoiceList :invoices="filteredInvoices" :loading="invoiceStore.loading" @download-pdf="downloadPDF" @delete-invoice="deleteInvoice" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useInvoiceStore } from '../../stores/invoices'
import type { Invoice } from '../../stores/invoices'
import InvoiceHeader from '../../components/invoices/InvoiceHeader.vue'
import InvoiceFilters from '../../components/invoices/InvoiceFilters.vue'
import InvoiceList from '../../components/invoices/InvoiceList.vue'
import { PlusIcon } from '@heroicons/vue/24/outline'

const invoiceStore = useInvoiceStore()

const searchQuery = ref('')
const statusFilter = ref('')
const periodFilter = ref('')
const clientId = ref<number | null>(null)
const dateFrom = ref<string | null>(null)
const dueDate = ref<string | null>(null)
const userId = ref<number | null>(null)

const filteredInvoices = computed(() => {
  let filtered = invoiceStore.invoices.data || []

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(invoice =>
      invoice.invoice_number.toLowerCase().includes(query) ||
      (invoice.client?.name || '').toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    filtered = filtered.filter(invoice => invoice.status === statusFilter.value)
  }

  if (periodFilter.value) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
    const startOfYear = new Date(now.getFullYear(), 0, 1)

    filtered = filtered.filter(invoice => {
      const issueDate = new Date(invoice.issue_date)
      switch (periodFilter.value) {
        case 'this_month':
          return issueDate >= startOfMonth
        case 'last_month':
          return issueDate >= startOfLastMonth && issueDate <= endOfLastMonth
        case 'this_year':
          return issueDate >= startOfYear
        default:
          return true
      }
    })
  }

  if (clientId.value) {
    filtered = filtered.filter(invoice => invoice.client_id === clientId.value)
  }

  if (dateFrom.value) {
    filtered = filtered.filter(invoice => new Date(invoice.issue_date) >= new Date(dateFrom.value!))
  }

  if (dueDate.value) {
    filtered = filtered.filter(invoice => invoice.due_date === dueDate.value)
  }

  if (userId.value) {
    filtered = filtered.filter(invoice => invoice.user_id === userId.value)
  }

  return filtered.sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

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

const downloadPDF = async (invoice: Invoice) => {
  const pdfBlob = await invoiceStore.generatePDF(invoice.id)
  if (pdfBlob) {
    const url = window.URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoice.invoice_number}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  }
}

const deleteInvoice = async (invoice: Invoice) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer la facture "${invoice.invoice_number}" ?`)) {
    await invoiceStore.deleteInvoice(invoice.id)
  }
}

watch(
  [searchQuery, statusFilter, periodFilter, clientId, dateFrom, dueDate, userId],
  () => {
    invoiceStore.fetchInvoices({
      search: searchQuery.value,
      status: statusFilter.value,
      client_id: clientId.value ?? undefined,
      date_from: dateFrom.value ?? undefined,
      due_date: dueDate.value ?? undefined,
      user_id: userId.value ?? undefined
    })
  },
  { immediate: true }
)

onMounted(() => {
  invoiceStore.fetchInvoices({
    search: searchQuery.value,
    status: statusFilter.value,
    client_id: clientId.value ?? undefined,
    date_from: dateFrom.value ?? undefined,
    due_date: dueDate.value ?? undefined,
    user_id: userId.value ?? undefined
  })
})
</script>