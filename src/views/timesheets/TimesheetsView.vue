<!-- <template>
  <div class="space-y-6">
    <TimesheetHeader @show-quick-invoice-modal="showQuickInvoiceModal = true" @create-new-timesheet="createNewTimesheet" />
    <TimesheetStats
      :total-hours="timesheetStore.totalHoursThisWeek"
      :total-billable-hours="timesheetStore.totalBillableHoursThisWeek"
      :total-amount="timesheetStore.totalAmountThisWeek"
      :efficiency-rate="efficiencyRate"
      :format-currency="formatCurrency"
    />
    <TimesheetFilters
      v-model:period-filter="periodFilter"
      v-model:status-filter="statusFilter"
      v-model:custom-start-date="customStartDate"
      v-model:custom-end-date="customEndDate"
    />
    <TimesheetList
      :filtered-timesheets="filteredTimesheets"
      :loading="timesheetStore.loading"
      :format-currency="formatCurrency"
      :format-week-range="timesheetStore.formatWeekRange"
      :get-status-class="getStatusClass"
      :get-status-label="getStatusLabel"
      @create-new-timesheet="createNewTimesheet"
      @generate-invoice="generateInvoice"
    />
    <QuickInvoiceModal
      :show="showQuickInvoiceModal"
      :loading="timesheetStore.loading"
      :clients="clientStore.clients"
      @close="showQuickInvoiceModal = false"
      @create-quick-invoice="createQuickInvoice"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Timesheet, useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import TimesheetHeader from '../../components/timesheets/TimesheetHeader.vue'
import TimesheetStats from '../../components/timesheets/TimesheetStats.vue'
import TimesheetFilters from '../../components/timesheets/TimesheetFilters.vue'
import TimesheetList from '../../components/timesheets/TimesheetList.vue'
import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue'
import {
  PlusIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ChartBarIcon,
  BoltIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()

const periodFilter = ref('current')
const statusFilter = ref('')
const customStartDate = ref('')
const customEndDate = ref('')
const showQuickInvoiceModal = ref(false)

const quickInvoiceForm = reactive({
  client_id: '',
  amount: 0,
  description: '',
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
})

const filteredTimesheets = computed(() => {
  let filtered = timesheetStore.timesheets
  if (statusFilter.value) {
    filtered = filtered.filter(t => t.status === statusFilter.value)
  }
  const now = new Date()
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0]
  const startOfLastWeek = new Date(new Date(startOfWeek).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  switch (periodFilter.value) {
    case 'current':
      filtered = filtered.filter(t => t.week_start === startOfWeek)
      break
    case 'last':
      filtered = filtered.filter(t => t.week_start === startOfLastWeek)
      break
    case 'month':
      filtered = filtered.filter(t => new Date(t.week_start) >= new Date(startOfMonth))
      break
    case 'custom':
      if (customStartDate.value && customEndDate.value) {
        filtered = filtered.filter(t =>
          new Date(t.week_start) >= new Date(customStartDate.value) &&
          new Date(t.week_start) <= new Date(customEndDate.value)
        )
      }
      break
  }
  return filtered.sort((a, b) => new Date(b.week_start).getTime() - new Date(a.week_start).getTime())
})

const efficiencyRate = computed(() => {
  const total = timesheetStore.totalHoursThisWeek
  const billable = timesheetStore.totalBillableHoursThisWeek
  return total > 0 ? Math.round((billable / total) * 100) : 0
})

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    invoiced: 'bg-purple-100 text-purple-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée'
  }
  return labels[status as keyof typeof labels] || status
}

const createNewTimesheet = async () => {
  const today = new Date()
  const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
  const weekStart = startOfWeek.toISOString().split('T')[0]
  const timesheet = await timesheetStore.createTimesheet(weekStart)
  if (timesheet) {
    router.push(`/timesheets/${timesheet.id}`)
  }
}

const generateInvoice = async (timesheet: Timesheet) => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.id)
    if (invoice) {
      router.push(`/invoices/${invoice.id}`)
    }
  }
}

const createQuickInvoice = async () => {
  const invoice = await timesheetStore.createQuickInvoice(quickInvoiceForm)
  if (invoice) {
    showQuickInvoiceModal.value = false
    router.push(`/invoices/${invoice.id}`)
  }
}

onMounted(async () => {
  await Promise.all([
    timesheetStore.fetchTimesheets(),
    clientStore.fetchClients()
  ])
})
</script> -->

<template>
  <div class="space-y-6">
    <TimesheetHeader @show-quick-invoice-modal="showQuickInvoiceModal = true" @create-new-timesheet="createNewTimesheet" />
    <TimesheetStats
      :total-hours="timesheetStore.totalHoursThisWeek"
      :total-billable-hours="timesheetStore.totalBillableHoursThisWeek"
      :total-amount="timesheetStore.totalAmountThisWeek"
      :efficiency-rate="efficiencyRate"
      :format-currency="formatCurrency"
    />
    <TimesheetFilters />
    <TimesheetList
      :filtered-timesheets="timesheetStore.timesheets" 
      :loading="timesheetStore.loading"
      :format-currency="formatCurrency"
      :format-week-range="timesheetStore.formatWeekRange"
      :get-status-class="getStatusClass"
      :get-status-label="getStatusLabel"
      @create-new-timesheet="createNewTimesheet"
      @generate-invoice="generateInvoice"
    />
    <QuickInvoiceModal
      :show="showQuickInvoiceModal"
      :loading="timesheetStore.loading"
      :clients="clientStore.clients"
      @close="showQuickInvoiceModal = false"
      @create-quick-invoice="createQuickInvoice"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Timesheet, useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import TimesheetHeader from '../../components/timesheets/TimesheetHeader.vue'
import TimesheetStats from '../../components/timesheets/TimesheetStats.vue'
import TimesheetFilters from '../../components/timesheets/TimesheetFilters.vue'
import TimesheetList from '../../components/timesheets/TimesheetList.vue'
import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue'
import {
  PlusIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ChartBarIcon,
  BoltIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()

const periodFilter = ref('current')
const statusFilter = ref('')
const customStartDate = ref('')
const customEndDate = ref('')
const showQuickInvoiceModal = ref(false)

const quickInvoiceForm = reactive({
  client_id: '',
  amount: 0,
  description: '',
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
})

const efficiencyRate = computed(() => {
  const total = timesheetStore.totalHoursThisWeek
  const billable = timesheetStore.totalBillableHoursThisWeek
  return total > 0 ? Math.round((billable / total) * 100) : 0
})

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    invoiced: 'bg-purple-100 text-purple-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée'
  }
  return labels[status as keyof typeof labels] || status
}

const createNewTimesheet = async () => {
  const today = new Date()
  const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
  const weekStart = startOfWeek.toISOString().split('T')[0]
  const timesheet = await timesheetStore.createTimesheet(weekStart)
  if (timesheet) {
    router.push(`/timesheets/${timesheet.id}`)
  }
}

const generateInvoice = async (timesheet: Timesheet) => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.id)
    if (invoice) {
      router.push(`/invoices/${invoice.id}`)
    }
  }
}

const createQuickInvoice = async () => {
  const invoice = await timesheetStore.createQuickInvoice(quickInvoiceForm)
  if (invoice) {
    showQuickInvoiceModal.value = false
    router.push(`/invoices/${invoice.id}`)
  }
}

onMounted(async () => {
  await Promise.all([
    timesheetStore.fetchTimesheets(),
    clientStore.fetchClients()
  ])
})
</script>