<template>
  <div class="space-y-6 py-5 mt-8">
    <DashboardQuickActions 
    :total-hours-this-week="timesheetStore.totalHoursThisWeek" @show-quick-invoice="showQuickInvoiceModal = true" />

    <DashboardStats 
    :clients-count="clientStore.clientsCount" 
    :invoices-count="invoiceStore.invoicesCount" 
    :total-revenue="invoiceStore.totalRevenue" 
    :total-expenses="expenseStore.totalExpenses" 
    :format-currency="formatCurrency" />
    
    
    <DashboardSummary 
    :total-hours-this-week="timesheetStore.totalHoursThisWeek" :total-billable-hours-this-week="timesheetStore.totalBillableHoursThisWeek" :total-amount-this-week="timesheetStore.totalAmountThisWeek" 
    :total-revenue="invoiceStore.totalRevenue" 
    :total-expenses="expenseStore.totalExpenses" 
    :profit="profit" 
    :format-currency="formatCurrency" />

    <DashboardCharts :initialize-charts="initializeCharts" />

    <DashboardRecentActivity 
    :recent-invoices="recentInvoices" 
    :recent-expenses="recentExpenses" 
    :format-currency="formatCurrency" 
    :get-status-class="getStatusClass" 
    :get-status-label="getStatusLabel" 
    :get-category-info="expenseStore.getCategoryInfo" />
    
    <DashboardQuickInvoiceModal 
      v-if="clientStore.clients.length > 0" 
      :show="showQuickInvoiceModal" 
      :clients="clientStore.clients" 
      :loading="timesheetStore.loading" 
      @create="createQuickInvoice" 
      @close="showQuickInvoiceModal = false" />


  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useClientStore } from '../stores/clients'
import { useInvoiceStore } from '../stores/invoices'
import { useExpenseStore } from '../stores/expenses'
import { useTimesheetStore } from '../stores/timesheets'
import DashboardQuickActions from '../components/dashboard/DashboardQuickActions.vue'
import DashboardStats from '../components/dashboard/DashboardStats.vue'
import DashboardSummary from '../components/dashboard/DashboardSummary.vue'
import DashboardCharts from '../components/dashboard/DashboardCharts.vue'
import DashboardRecentActivity from '../components/dashboard/DashboardRecentActivity.vue'
import DashboardQuickInvoiceModal from '../components/dashboard/DashboardQuickInvoiceModal.vue'

const router = useRouter()
const clientStore = useClientStore()
const invoiceStore = useInvoiceStore()
const expenseStore = useExpenseStore()
const timesheetStore = useTimesheetStore()

const showQuickInvoiceModal = ref(false)

// Get the most recent invoices (e.g., last 5)
const recentInvoices = computed(() => {
  return invoiceStore.invoices?.data?.slice(-5).reverse() || []
})

// Get the most recent expenses (e.g., last 5)
const recentExpenses = computed(() => {
  return expenseStore.expenses?.slice(-5).reverse() || []
})

const profit = computed(() => invoiceStore.totalRevenue - expenseStore.totalExpenses)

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

const createQuickInvoice = async (formData: any) => {
  const invoice = await timesheetStore.createQuickInvoice(formData)
  if (invoice) {
    showQuickInvoiceModal.value = false
    router.push(`/invoices/${invoice.id}`)
  }
}

const initializeCharts = async () => {
  await nextTick()
  // Logique de création des graphiques (déjà présente dans l'original)
}

onMounted(async () => {
  await Promise.all([
    clientStore.fetchClients(),
    invoiceStore.fetchInvoices(),
    expenseStore.fetchExpenses(),
    timesheetStore.fetchTimesheets()
  ])
  initializeCharts()
})
</script>