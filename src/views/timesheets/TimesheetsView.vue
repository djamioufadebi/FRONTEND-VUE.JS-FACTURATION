<template>
  <div class="space-y-6">
    <div v-if="timesheetStore.loading" class="text-center py-2 text-blue-600">Chargement en cours...</div>
    <div v-if="timesheetStore.error" class="text-center py-2 text-red-500">{{ timesheetStore.error }}</div>
    <TimesheetStats
      :total-hours="timesheetStore.totalHoursThisWeek"
      :total-billable-hours="timesheetStore.totalBillableHoursThisWeek"
      :total-amount="timesheetStore.totalAmountThisWeek"
      :efficiency-rate="efficiencyRate"
      :format-currency="formatCurrency"
    />
    <TimesheetList
      :filtered-timesheets="mappedTimesheets"
      :loading="timesheetStore.loading"
      :format-currency="formatCurrency"
      :get-status-class="getStatusClass"
      :get-status-label="getStatusLabel"
    />
    <QuickInvoiceModal
      :show="showQuickInvoiceModal"
      :loading="timesheetStore.loading"
      :clients="clientStore.clients"
      @close="showQuickInvoiceModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import TimesheetStats from '../../components/timesheets/TimesheetStats.vue'
import TimesheetList from '../../components/timesheets/TimesheetList.vue'
import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue'
import { TimesheetEntry } from '../../stores/timesheets'


const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()

const showQuickInvoiceModal = ref(false)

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

const mappedTimesheets = computed((): {
  id: number
  date: string
  total_hours: number
  is_billable: boolean
  invoiced: boolean
  total_amount: number
  status: string
  client: { hourly_rate?: number; name?: string }
  entries: TimesheetEntry[]
}[] => {
  return timesheetStore.timesheets.map(timesheet => {
    const client = timesheet.client || { hourly_rate: '0', name: 'Inconnu' }
    return {
      id: timesheet.id,
      date: timesheet.date,
      total_hours: timesheet.total_hours,
      is_billable: timesheet.is_billable,
      invoiced: timesheet.invoiced || false,
      total_amount: timesheet.total_amount,
      status: timesheet.status,
      client: {
        hourly_rate: client.hourly_rate ? parseFloat(client.hourly_rate) : 0,
        name: client.name || 'Client inconnu'
      },
      entries: timesheet.entries
    }
  })
})


/* const generateInvoice = async (timesheet: any) => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.id, timesheet.client_id);
    if (invoice) {
      router.push(`/invoices/${invoice.id}`);
    } else {
      toastStore.showToast('Échec de la génération de la facture', 'error');
    }
  }
}; */

onMounted(async () => {
  await Promise.all([
    timesheetStore.fetchTimesheets(),
    clientStore.fetchClients()
  ])
  //console.log('Timesheets récupérés:', timesheetStore.timesheets)
})
</script>