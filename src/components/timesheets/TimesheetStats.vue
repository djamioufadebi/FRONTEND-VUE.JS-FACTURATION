```vue
<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Heures cette semaine</p>
            <p class="text-2xl font-bold text-gray-900">{{ totalHoursClient }}h</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Heures facturables</p>
            <p class="text-2xl font-bold text-green-600">{{ totalBillableHoursClient }}h</p>
          </div>
          <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">

          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Montant facturé</p>
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalInvoicedAmountClient) }}</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Montant non facturé</p>
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalNonInvoicedAmountClient) }}</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import { isWithinInterval } from 'date-fns'

const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()

const props = defineProps<{
  totalHours: number
  totalBillableHours: number
  totalAmount: number
  efficiencyRate: number
  formatCurrency: (amount: number) => string
  selectedClientId: number | null
}>()

const hourlyRate = computed(() => {
  if (!props.selectedClientId) return 0
  const client = clientStore.clients.find(c => c.id === props.selectedClientId)
  return client ? Number(client.hourly_rate) || 0 : 0
})

const totalHoursClient = computed(() => {
  if (!props.selectedClientId) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === props.selectedClientId)
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(entry =>
        isWithinInterval(new Date(entry.date), {
          start: timesheetStore.currentWeekStart,
          end: timesheetStore.currentWeekEnd,
        })
      )
      return sum + entries.reduce((entrySum, entry) => entrySum + (Number(entry.hours) || 0), 0)
    }, 0)
})

// Total des heures facturables pour le client sélectionné dans la semaine courante
const totalBillableHoursClient = computed(() => {
  if (!props.selectedClientId) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === props.selectedClientId && ts.is_billable)
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(entry =>
        isWithinInterval(new Date(entry.date), {
          start: timesheetStore.currentWeekStart,
          end: timesheetStore.currentWeekEnd,
        }) && entry.is_billable
      )
      return sum + entries.reduce((entrySum, entry) => entrySum + (Number(entry.hours) || 0), 0)
    }, 0)
})

// Montant facturé : somme des montants des entrées facturées
const totalInvoicedAmountClient = computed(() => {
  if (!props.selectedClientId) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === props.selectedClientId && (ts.invoiced || ts.status === 'invoiced'))
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(entry =>
        isWithinInterval(new Date(entry.date), {
          start: timesheetStore.currentWeekStart,
          end: timesheetStore.currentWeekEnd,
        }) && entry.status === 'invoiced'
      )
      return sum + entries.reduce((entrySum, entry) => entrySum + (Number(entry.total) || 0), 0)
    }, 0)
})

// Montant non facturé : somme des montants des entrées non facturées
const totalNonInvoicedAmountClient = computed(() => {
  if (!props.selectedClientId) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === props.selectedClientId && ts.is_billable)
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(entry =>
        isWithinInterval(new Date(entry.date), {
          start: timesheetStore.currentWeekStart,
          end: timesheetStore.currentWeekEnd,
        }) && entry.is_billable && entry.status !== 'invoiced'
      )
      return sum + entries.reduce((entrySum, entry) => {
        const hours = Number(entry.hours) || 0
        const rate = Number(entry.hourly_rate) || hourlyRate.value
        return entrySum + (hours * rate)
      }, 0)
    }, 0)
})
</script>
```