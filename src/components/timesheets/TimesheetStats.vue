
<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Heures cette semaine</p>
            <p class="text-2xl font-bold text-gray-900">{{ totalHours }}h</p>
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
            <!-- Ici : ça doit se mettre à jours automatiquement et réactif quand on met à jour une entrée -->
            <p class="text-2xl font-bold text-green-600">{{ totalBillableHours }}h</p>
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
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalInvoicedAmount) }}</p>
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
            <!-- Ici : ça doit se mettre à jours automatiquement et réactif quand on met à jour une entrée -->
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalNonInvoicedAmount) }}</p>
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
import { isWithinInterval } from 'date-fns'

const timesheetStore = useTimesheetStore()

const props = defineProps<{
  totalHours: number
  totalBillableHours: number
  totalNonInvoicedAmount: number
  efficiencyRate: number
  formatCurrency: (amount: number) => string
  selectedClientId: number | null
}>()

const totalInvoicedAmount = computed(() => {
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
</script>
