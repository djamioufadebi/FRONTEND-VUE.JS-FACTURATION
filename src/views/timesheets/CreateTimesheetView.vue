<template>
  <div class="timesheets-page min-h-screen bg-gray-50 p-2">
    <!-- Header -->
    <div class="page-header bg-white rounded-lg shadow-md p-3 mb-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div class="header-info">
          <p class="page-subtitle text-sm text-gray-600">
            Semaine du {{ format(timesheetsStore.currentWeekStart, 'dd MMMM') }} au
            {{ format(timesheetsStore.currentWeekEnd, 'dd MMMM yyyy', { locale: fr }) }}
          </p>
        </div>
        <div class="header-actions flex gap-3">
          <button
            @click="showCopyModal = true"
            :disabled="timesheetsStore.loading || clientsStore.loading"
            class="btn btn-secondary flex items-center gap-2"
          >
            <i class="fas fa-copy"></i>
            <span v-if="timesheetsStore.loading || clientsStore.loading" class="animate-pulse">Chargement...</span>
            <span v-else>Copier semaine</span>
          </button>
          <button
            @click="saveWeek"
            :disabled="timesheetsStore.saving || !timesheetRows.length"
            class="btn btn-primary flex items-center gap-2"
          >
            <i class="fas fa-save"></i>
            <span v-if="timesheetsStore.saving" class="animate-pulse">Sauvegarde...</span>
            <span v-else>Sauvegarder</span>
          </button>
        </div>
      </div>
      <!-- Week Navigation -->
      <div class="week-navigation flex justify-between items-center mt-6 border-t pt-4">
        <button
          @click="timesheetsStore.previousWeek(); fetchData()"
          :disabled="timesheetsStore.loading || clientsStore.loading"
          class="nav-btn flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 disabled:opacity-50"
        >
          <i class="fa fa-chevron-left"></i>
          Précédente
        </button>
        <div class="week-info text-center">
          <button
            @click="timesheetsStore.goToCurrentWeek(); fetchData()"
            :disabled="timesheetsStore.loading || clientsStore.loading"
            class="current-week-btn px-4 py-2 text-sm text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 disabled:opacity-50"
          >
            Semaine actuelle
          </button>
          <div class="week-stats flex gap-4 text-sm text-gray-500 mt-2">
            <span>{{ timesheetsStore.weeklyTotal }}h total</span>
            <span>{{ Object.keys(timesheetsStore.weeklyTotalByClient).length }} clients</span>
          </div>
        </div>
        <button
          @click="timesheetsStore.nextWeek(); fetchData()"
          :disabled="timesheetsStore.loading || clientsStore.loading"
          class="nav-btn flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 disabled:opacity-50"
        >
          Suivante
          <i class="fa fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Client Selection -->
    <div class="client-selection-card bg-white rounded-lg shadow-md p-6 mb-6">
      <div class="flex justify-between items-center mb-4">
        <h3 class="section-title text-lg font-semibold text-gray-900">Clients actifs</h3>
      </div>
      <div v-if="clientsStore.loading" class="text-center py-4">Chargement des clients...</div>
      <div v-else-if="clientsStore.error" class="text-center py-4 text-red-500">{{ clientsStore.error }}</div>
      <div v-else-if="!clientsStore.clients || clientsStore.clients.length === 0" class="text-center py-4 text-gray-500">Aucun client disponible</div>
      <div v-else class="clients-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="client in clientsStore.clients"
          :key="client.id"
          @click="selectClient(client.id)"
          :class="[
            'client-card p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-all',
            selectedClientIds.includes(client.id) ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : ''
          ]"
        >
          <div class="client-info flex justify-between items-center">
            <div class="space-y-1">
              <div class="client-name font-medium text-gray-900">{{ client.name }}</div>
              <div class="client-rate text-sm text-green-600">{{ formatCurrency(client.hourly_rate || 0) }}/h</div>
              <div class="client-hours text-xs text-gray-500">{{ client.weekly_working_hours || 0 }}h/semaine</div>
            </div>
            <div v-if="selectedClientIds.includes(client.id)" class="selected-indicator w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center">
              <Check class="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Timesheet Grid -->
    <div class="timesheet-grid-card bg-white rounded-lg shadow-md p-6 mb-6">
      <div class="grid-header flex justify-between items-center mb-6">
        <h3 class="section-title text-lg font-semibold text-gray-900">Saisie des heures</h3>
        <button @click="addTimesheetRow" class="btn btn-outline flex items-center gap-2" :disabled="timesheetsStore.loading || clientsStore.loading || !clientsStore.clients?.length">
          <Plus class="w-4 h-4" />
          Ajouter ligne
        </button>
      </div>
      <div class="timesheet-grid overflow-x-auto">
        <div class="grid-header-row grid grid-cols-[1fr,repeat(7,minmax(0,1fr))] gap-2 pb-2 border-b border-gray-200">
          <div class="client-column-header text-sm font-medium text-gray-900 p-3">Client</div>
          <div
            v-for="day in timesheetsStore.weekDays"
            :key="day.date"
            :class="['day-column-header text-center p-3 space-y-1', day.isWeekend ? 'bg-gray-50 rounded' : '']"
          >
            <div class="day-name text-sm font-medium text-gray-900">{{ day.shortName }}</div>
            <div class="day-number text-xs text-gray-500">{{ day.dayNumber }}</div>
          </div>
        </div>
        <div
          v-for="(row, rowIndex) in timesheetRows"
          :key="rowIndex"
          class="timesheet-row grid grid-cols-[1fr,repeat(7,minmax(0,1fr))] gap-2 py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors group"
        >
          <div class="client-column p-2">
            <div class="client-project-selector space-y-2">
              <select
                v-model="row.client_id"
                @change="handleClientSelection(rowIndex)"
                class="client-select w-full text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Sélectionner un client</option>
                <option v-for="client in clientsStore.clients" :key="client.id" :value="client.id">
                  {{ client.name }}
                </option>
              </select>
            </div>
          </div>
          <div
            v-for="day in timesheetsStore.weekDays"
            :key="day.date"
            :class="['day-column p-1', day.isWeekend ? 'bg-gray-50 rounded' : '']"
          >
            <TimesheetCell
              :date="day.date"
              :client-id="row.client_id"
              :entry="getEntryForDay(rowIndex, day.date)"
              :hourly-rate="getClientHourlyRate(row.client_id)"
              @update="updateEntry"
              @delete="deleteEntry"
            />
          </div>
          <div class="total-column p-2 text-center">
            <div class="row-total space-y-1">
              <div class="total-hours text-lg font-bold text-gray-900">{{ getRowTotal(rowIndex) }}h</div>
              <div class="total-amount text-sm text-green-600 font-medium">{{ formatCurrency(getRowAmount(rowIndex)) }}</div>
            </div>
          </div>
          <div class="row-actions absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button @click="removeTimesheetRow(rowIndex)" class="remove-row-btn p-1 text-red-400 hover:text-red-600" v-if="timesheetRows.length > 1">
              <i class="fa fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="weekly-totals-row grid grid-cols-[1fr,repeat(7,minmax(0,1fr))] gap-2 pt-4 border-t-2 border-gray-300 bg-gray-50 rounded-lg">
          <div class="client-column p-3">
            <strong class="text-sm font-medium text-gray-900">Total semaine</strong>
          </div>
          <div
            v-for="day in timesheetsStore.weekDays"
            :key="day.date"
            :class="['day-column p-2 text-center', day.isWeekend ? 'bg-gray-50 rounded' : '']"
          >
            <div class="daily-total text-sm font-medium text-gray-900">{{ getDayTotal(day.date) }}h</div>
          </div>
          <div class="total-column p-3 text-center">
            <div class="grand-total space-y-1">
              <div class="total-hours text-lg font-bold text-gray-900">{{ timesheetsStore.weeklyTotal }}h</div>
              <div class="total-amount text-sm text-green-600 font-medium">{{ formatCurrency(getWeeklyAmount()) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Weekly Summary -->
    <div class="weekly-summary-card bg-white rounded-lg shadow-md p-6">
      <h3 class="section-title text-lg font-semibold text-gray-900 mb-4">Résumé de la semaine</h3>
      <div class="summary-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="(summary, clientId) in timesheetsStore.weeklyTotalByClient"
          :key="clientId"
          class="client-summary p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
        >
          <div class="client-summary-header flex items-center gap-2 mb-3">
            <Building2 class="w-5 h-5 text-blue-600" />
            <span class="client-name text-sm font-medium text-gray-900">{{ summary.client_name || getClientName(clientId) || 'Client inconnu' }}</span>
          </div>
          <div class="client-summary-stats flex justify-between">
            <div class="stat text-center">
              <span class="stat-value text-lg font-bold text-gray-900">{{ summary.hours }}h</span>
              <span class="stat-label text-xs text-gray-500">Heures</span>
            </div>
            <div class="stat text-center">
              <span class="stat-value text-lg font-bold text-gray-900">{{ formatCurrency(summary.amount || 0) }}</span>
              <span class="stat-label text-xs text-gray-500">Montant</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Copy Week Modal -->
    <TransitionRoot as="template" :show="showCopyModal">
      <Dialog as="div" class="relative z-50" @close="showCopyModal = false">
        <TransitionChild
          as="template"
          enter="ease-out duration-300"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="ease-in duration-200"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </TransitionChild>
        <div class="fixed inset-0 z-10 overflow-y-auto">
          <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <TransitionChild
              as="template"
              enter="ease-out duration-300"
              enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enter-to="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leave-from="opacity-100 translate-y-0 sm:scale-100"
              leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <DialogPanel class="modal-panel relative bg-white rounded-lg p-6 text-left shadow-xl w-full max-w-md">
                <div class="modal-header flex items-start gap-4 mb-4">
                  <div class="modal-icon flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                    <i class="fa fa-copy text-blue-600"></i>
                  </div>
                  <div class="modal-title-section">
                    <DialogTitle as="h3" class="modal-title text-lg font-medium text-gray-900">Copier une semaine</DialogTitle>
                    <p class="modal-description text-sm text-gray-500">Sélectionnez la semaine à copier dans la semaine actuelle.</p>
                  </div>
                </div>
                <div class="modal-actions flex gap-3">
                  <button
                    type="button"
                    @click="copyPreviousWeek"
                    class="btn btn-primary flex-1"
                    :disabled="timesheetsStore.loading || clientsStore.loading"
                  >
                    Semaine précédente
                  </button>
                  <button
                    type="button"
                    @click="showCopyModal = false"
                    class="btn btn-secondary flex-1"
                  >
                    Annuler
                  </button>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { format, subWeeks } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Dialog } from '@headlessui/vue'
import {  DialogPanel } from '@headlessui/vue'
import { DialogTitle } from '@headlessui/vue'
import {  TransitionChild } from '@headlessui/vue'
import {  TransitionRoot } from '@headlessui/vue'
import { Check } from 'lucide-vue-next'
import { Plus } from 'lucide-vue-next'
import {  Building2 } from 'lucide-vue-next'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import TimesheetCell from './TimesheetCell.vue'
import type { TimesheetEntry, TimesheetInput } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'

const toastStore = useToastStore()
const timesheetsStore = useTimesheetStore()
const clientsStore = useClientStore()
const showCopyModal = ref(false)
const globalComment = ref('')
const clientSearch = ref('')
const selectedClientIds = ref<number[]>([])

interface TimesheetRow {
  client_id: number | null
  entries: { [key: string]: TimesheetEntry }
}

const timesheetRows = ref<TimesheetRow[]>([])

const filteredClients = computed(() => clientsStore.clients || [])

const selectClient = (clientId: number) => {
  if (!selectedClientIds.value.includes(clientId)) {
    selectedClientIds.value.push(clientId)
    addTimesheetRowForClient(clientId)
  }
}

const addTimesheetRowForClient = (clientId: number) => {
  if (!timesheetRows.value.some(row => row.client_id === clientId)) {
    const client = clientsStore.clients.find(c => c.id === clientId)
    if (client && client.weekly_working_hours) {
      const row: TimesheetRow = { client_id: client.id, entries: {} }
      const dailyHours = client.weekly_working_hours / 5
      timesheetsStore.weekDays.forEach(day => {
        if (!day.isWeekend) {
          row.entries[day.date] = {
            client_id: client.id,
            date: day.date,
            description: '',
            hours: dailyHours,
            hourly_rate: client.hourly_rate || 0,
            total: dailyHours * (client.hourly_rate || 0),
            is_billable: true,
            status: 'draft',
            start_time: '09:00',
            end_time: format(new Date(new Date('2000-01-01T09:00:00').getTime() + dailyHours * 60 * 60 * 1000), 'HH:mm')
          }
        }
      })
      timesheetRows.value.push(row)
    }
  }
}

const handleClientSelection = (rowIndex: number) => {
  const row = timesheetRows.value[rowIndex]
  if (row.client_id && !timesheetRows.value.some(r => r.client_id === row.client_id && r !== row)) {
    addTimesheetRowForClient(row.client_id)
  }
}

const addTimesheetRow = () => {
  if (timesheetRows.value.length === 0 || timesheetRows.value.every(row => row.client_id)) {
    timesheetRows.value.push({ client_id: null, entries: {} })
  }
}

const removeTimesheetRow = (index: number) => {
  if (timesheetRows.value.length > 1) {
    const row = timesheetRows.value[index]
    if (row.client_id) selectedClientIds.value = selectedClientIds.value.filter(id => id !== row.client_id)
    timesheetRows.value.splice(index, 1)
  }
}

const getEntryForDay = (rowIndex: number, date: string): TimesheetEntry | null => {
  const row = timesheetRows.value[rowIndex]
  return row.entries[date] || null
}

const getClientHourlyRate = (clientId: number | null): number => {
  return clientsStore.clients.find(c => c.id === clientId)?.hourly_rate || 0
}

const getRowTotal = (rowIndex: number): number => {
  return timesheetsStore.weekDays.reduce((sum, day) => {
    const entry = getEntryForDay(rowIndex, day.date)
    return sum + (entry?.hours || 0)
  }, 0)
}

const getRowAmount = (rowIndex: number): number => {
  return timesheetsStore.weekDays.reduce((sum, day) => {
    const entry = getEntryForDay(rowIndex, day.date)
    return sum + (entry?.total || 0)
  }, 0)
}

const getDayTotal = (date: string): number => {
  return timesheetRows.value.reduce((sum, row) => {
    const entry = row.entries[date]
    return sum + (entry?.hours || 0)
  }, 0)
}

const getWeeklyAmount = (): number => {
  return Object.values(timesheetsStore.weeklyTotalByClient).reduce((sum, summary) => sum + (summary.amount || 0), 0)
}

const getClientName = (clientId: number): string | undefined => {
  const client = clientsStore.clients.find(c => c.id === clientId)
  return client ? client.name : undefined
}

const updateEntry = async (entryData: TimesheetEntry) => {
  const rowIndex = timesheetRows.value.findIndex(row => row.client_id === entryData.client_id)
  if (rowIndex > -1) timesheetRows.value[rowIndex].entries[entryData.date] = entryData
  await timesheetsStore.saveEntry(entryData)
  await fetchData()
}

const deleteEntry = async (entryId: number) => {
  await timesheetsStore.deleteEntry(entryId)
  timesheetRows.value.forEach(row => {
    Object.keys(row.entries).forEach(date => {
      if (row.entries[date]?.id === entryId) delete row.entries[date]
    })
  })
  await fetchData()
}

const saveWeek = async () => {
  const timesheetsData: TimesheetInput[] = timesheetRows.value
    .filter(row => row.client_id !== null)
    .map((row): TimesheetInput => {
      const entries = timesheetsStore.weekDays
        .filter(day => row.entries[day.date] && row.entries[day.date].hours > 0)
        .map(day => ({
          ...row.entries[day.date],
          client_id: row.client_id!,
          date: day.date
        }));
      const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);
      return {
        client_id: row.client_id!,
        date: timesheetsStore.currentWeekStart.toISOString().split('T')[0],
        hours: totalHours,
        description: row.entries[timesheetsStore.weekDays[0].date]?.description || '',
        global_comment: globalComment.value,
        status: 'draft',
        start_time: entries[0]?.start_time || '09:00',
        end_time: entries[0]?.end_time || '17:00',
        is_billable: entries.every(entry => entry.is_billable),
        entries: entries
      };
    });

  console.log('Timesheets to save:', timesheetsData);
  await timesheetsStore.saveBatchEntries(timesheetsData);
  toastStore.showToast('Feuille de temps créé avec succès !', 'success');
  await fetchData();
};

const copyPreviousWeek = async () => {
  const previousWeek = subWeeks(timesheetsStore.currentWeekStart, 1)
  await timesheetsStore.copyWeek(previousWeek)
  showCopyModal.value = false
  await fetchData()
}

const fetchData = async () => {
  await Promise.all([
    timesheetsStore.fetchTimesheets(),
    clientsStore.fetchClients({
      searchQuery: '',
      statusFilter: '',
      dateFilter: '',
      contractDateFilter: '',
      contractEndDateFilter: '',
      hourlyRateFilter: null,
      currencyFilter: '',
      cityFilter: '',
      postalCodeFilter: '',
      countryFilter: '',
      typeFilter: ''
    }, 1, 50)
  ])
  console.log('Fetched timesheets:', timesheetsStore.timesheets)
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
}

onMounted(async () => {
  await fetchData()
})

watch(() => timesheetsStore.currentWeek, async () => {
  await fetchData()
})

watch(clientSearch, () => {
  selectedClientIds.value = selectedClientIds.value.filter(id => filteredClients.value.some(c => c.id === id))
})
</script>