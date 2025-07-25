<template>
  <div class="space-y-4 py-2">
    <DashboardQuickActions
    :total-hours-this-week="timesheetStore.totalHoursThisWeek" @show-quick-invoice="showQuickInvoiceModal = true" />

    <DashboardStats
    :clients-count="clientStore.clientsCount"
    :invoices-count="invoiceStore.invoicesCount"
    :total-revenue="invoiceStore.totalRevenue"
    :total-expenses="expenseStore.totalExpenses"
    :format-currency="formatCurrency"/>

    <DashboardSummary
    :total-hours-this-week="timesheetStore.totalHoursThisWeek" :total-billable-hours-this-week="timesheetStore.totalBillableHoursThisWeek" :total-amount-this-week="timesheetStore.totalAmountThisWeek"
    :total-revenue="invoiceStore.totalRevenue"
    :total-expenses="expenseStore.totalExpenses"
    :profit="profit"
    :format-currency="formatCurrency" />

    <DashboardCharts :initialize-charts="initializeCharts" />

    <DashboardQuickInvoiceModal
      v-if="clientStore.clients.length > 0"
      :show="showQuickInvoiceModal"
      :clients="clientStore.clients"
      :loading="timesheetStore.loading"
      @close="showQuickInvoiceModal = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick } from 'vue'
import { useClientStore } from '../stores/clients'
import { useInvoiceStore } from '../stores/invoices'
import { useExpenseStore } from '../stores/expenses'
import { useTimesheetStore } from '../stores/timesheets'
import DashboardQuickActions from '../components/dashboard/DashboardQuickActions.vue'
import DashboardStats from '../components/dashboard/DashboardStats.vue'
import DashboardSummary from '../components/dashboard/DashboardSummary.vue'
import DashboardCharts from '../components/dashboard/DashboardCharts.vue'
/* import DashboardRecentActivity from '../components/dashboard/DashboardRecentActivity.vue' */
import DashboardQuickInvoiceModal from '../components/dashboard/DashboardQuickInvoiceModal.vue'


const clientStore = useClientStore()
const invoiceStore = useInvoiceStore()
const expenseStore = useExpenseStore()
const timesheetStore = useTimesheetStore()

const showQuickInvoiceModal = ref(false)


const profit = computed(() => invoiceStore.totalRevenue - expenseStore.totalExpenses)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}




const initializeCharts = async () => {
  await nextTick()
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
