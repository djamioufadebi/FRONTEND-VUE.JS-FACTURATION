<template>
  <div>
    <div class="timesheets-page min-h-screen bg-gray-100 p-2 sm:p-3 dark:bg-gray-800 dark:text-white">
      <CreateTimesheetHeader />
      <div class="navigation-bar flex flex-col sm:flex-row justify-between items-center mb-2 sm:mb-4">
        <button
          @click="timesheetsStore.previousWeek(); fetchData()"
          :disabled="timesheetsStore.loading || clientsStore.loading"
          class="nav-btn flex items-center gap-3 px-4 py-2 border border-gray-300 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 
          disabled:opacity-50 w-full sm:w-auto mb-2 sm:mb-0 dark:border-gray-700 dark:bg-blue-700 dark:hover:bg-blue-800"
        >
          <i class="fa fa-chevron-left"></i>
          Précédente
        </button>
        <div class="week-info text-center font-bold mb-2 sm:mb-0 w-full sm:w-auto px-2 dark:text-white dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700">
          {{ formatWeekRange(timesheetsStore.currentWeekStart, timesheetsStore.currentWeekEnd) }}
        </div>
        <button
          @click="timesheetsStore.goToCurrentWeek(); fetchData()"
          :disabled="timesheetsStore.loading || clientsStore.loading"
          class="current-week-btn px-2 sm:px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto mb-2 sm:mb-0 dark:bg-blue-700 dark:hover:bg-blue-800"
        >
          Semaine actuelle
        </button>
        <button
          @click="timesheetsStore.nextWeek(); fetchData()"
          :disabled="timesheetsStore.loading || clientsStore.loading"
          class="nav-btn flex items-center gap-3 px-4 py-2 border border-gray-300 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto dark:border-gray-700 dark:bg-blue-700 dark:hover:bg-blue-800"
        >
          Suivante
          <i class="fa fa-chevron-right"></i>
        </button>
      </div>
      <div class="timesheet-grid-card bg-white rounded-lg shadow p-2 sm:p-3 mb-2 sm:mb-4 dark:bg-gray-600 dark:text-white dark:border-gray-700">
        <div class="client-selection-container mb-2 sm:mb-4">
          <select 
            id="clientSelect" 
            ref="clientSelect" 
            class="w-full sm:w-[300px] px-2 sm:px-3 py-2 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all dark:bg-gray-600 dark:text-black dark:border-gray-700" 
            @change="(e: Event) => {
              const target = e.target as HTMLSelectElement;
              if (target && target.value) handleClientSelection(parseInt(target.value));
            }"
          >
            <option value="" disabled>Sélectionner un client</option>
            <option v-for="client in filteredClients" :key="client.id" :value="client.id" :selected="client.id === selectedClientId">
              {{ client.name }} - {{ formatCurrency(client.hourly_rate || 0) }}/h ({{ client.weekly_working_hours || 0 }}h/semaine)
            </option>
          </select>
        </div>
        <div class="timesheet-grid overflow-x-auto">
          <div class="grid-header-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr)] gap-0 pb-1 sm:pb-2 border-b-2 border-gray-200 dark:bg-gray-600 dark:text-white dark:border-gray-700">
            <div class="client-column-header text-xs sm:text-sm font-medium text-gray-900 p-1 sm:p-2 bg-gray-50 rounded-tl-lg border-r border-gray-300 dark:border-gray-500">Client</div>
            <div v-for="day in timesheetsStore.weekDays" :key="day.date" class="day-column-header text-center p-1 sm:p-2 bg-gray-50 border-r border-gray-300 dark:border-gray-500" :class="{ 'bg-gray-100': day.isWeekend }">
              <div class="day-name text-xs sm:text-sm font-medium text-gray-900">{{ day.shortName }}</div>
              <div class="day-number text-xs sm:text-sm text-gray-500">{{ day.dayNumber }}</div>
            </div>
            <div class="total-column-header text-center p-1 sm:p-2 bg-gray-50 rounded-tr-lg">Total</div>
          </div>
          <div v-for="(row, rowIndex) in timesheetRows" :key="rowIndex" class="timesheet-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr)] gap-0 py-1 sm:py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-700">
            <div class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500">
              <span class="text-xs sm:text-sm font-medium text-gray-900">{{ getClientName(row.client_id || 0) }}</span>
            </div>
            <div v-for="day in timesheetsStore.weekDays" :key="day.date" class="day-column p-0.5 sm:p-1 border-r border-gray-200 dark:border-gray-500" :class="{ 'bg-gray-50': day.isWeekend }">
              <TimesheetCell :date="day.date" :client-id="row.client_id || 0" :entry="getEntryForDay(rowIndex, day.date)" :hourly-rate="getClientHourlyRate(row.client_id)" @update="updateEntry" />
            </div>
            <div class="total-column p-1 sm:p-2 text-center border-r border-gray-200 dark:border-gray-500 dark:bg-gray-600 dark:text-white">
              <div class="row-total space-y-0.5 sm:space-y-1">
                <div class="total-hours text-xs sm:text-sm font-bold text-gray-900">{{ getRowTotal(rowIndex) }}h</div>
                <div class="total-amount text-xs sm:text-sm text-green-600 font-medium">{{ formatCurrency(getRowAmount(rowIndex)) }}</div>
              </div>
            </div>
            <div class="row-actions flex justify-end items-center gap-0.5 sm:gap-1 dark:bg-gray-600 dark:text-white">
              <button @click="removeTimesheetRow(rowIndex)" class="remove-row-btn p-0.5 sm:p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-all" v-if="timesheetRows.length > 0" title="Supprimer la ligne">
                <Trash2 class="w-2 sm:w-4 h-2 sm:h-4" />
              </button>
            </div>
          </div>
          <div class="weekly-totals-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr)] gap-0 pt-1 sm:pt-2 border-t-2 border-gray-300 bg-gray-50 rounded-b-lg">
            <div class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500">
              <strong class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">Total semaine</strong>
            </div>
            <div v-for="day in timesheetsStore.weekDays" :key="day.date" class="day-column p-0.5 sm:p-1 text-center border-r border-gray-200 dark:border-gray-500" :class="{ 'bg-gray-100': day.isWeekend }">
              <div class="daily-total text-xs sm:text-sm font-medium text-gray-900 dark:text-white">{{ getDayTotal(day.date) }}h</div>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-2">
        <label class="block text-xs sm:text-sm font-medium text-gray-700 dark:text-white">Commentaire</label>
        <textarea
          v-model="globalComment"
          class="w-full px-2 sm:px-3 py-1 text-xs sm:text-sm border border-gray-300 dark:border-gray-600 dark:text-white dark:bg-gray-600 dark:hover:bg-gray-700 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
          rows="2"
          placeholder="Ajoutez un commentaire pour la semaine..."
        ></textarea>
      </div>
      <div class="footer-actions flex flex-col sm:flex-row gap-1 sm:gap-2 mt-2 sm:mt-3">
                    <!-- Je veux mettre en place la fonctionnalité de copie de la feuille de temps de la semaine précedent d'un client vers une autre semaine (semaine actuelle) pour gagner du temps.
                     Aide-moi à bien le mettre en place  -->

        <button @click="showCopyModal = true" :disabled="timesheetsStore.loading || clientsStore.loading" class="btn btn-secondary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium w-full sm:w-auto">
          <i class="fas fa-copy"></i>
          <span v-if="timesheetsStore.loading || clientsStore.loading" class="animate-pulse">Chargement...</span>
          <span v-else>Copier semaine</span>
        </button>
        <button @click="saveWeek" :disabled="timesheetsStore.saving || !timesheetRows.length" class="btn btn-primary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium w-full sm:w-auto">
          <i class="fas fa-save"></i>
          <span v-if="timesheetsStore.saving" class="animate-pulse">Sauvegarde...</span>
          <span v-else>Sauvegarder</span>
        </button>
        <button @click="navigateToTimesheets" class="btn btn-secondary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium w-full sm:w-auto">Retour aux feuilles de temps</button>
      </div>
    </div>
    <TransitionRoot as="template" :show="showCopyModal">
      <Dialog as="div" class="relative z-50" @close="showCopyModal = false">
        <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </TransitionChild>
        <div class="fixed inset-0 z-10 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-2 sm:p-3 text-center">
            <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 translate-y-4 sm:scale-95" enter-to="opacity-100 translate-y-0 sm:scale-100" leave="ease-in duration-200" leave-from="opacity-100 translate-y-0 sm:scale-100" leave-to="opacity-0 translate-y-4 sm:scale-95">
              <DialogPanel class="modal-panel bg-white rounded-lg p-2 sm:p-3 text-left shadow w-full max-w-xs sm:max-w-sm md:max-w-md transform transition-all">
                <div class="modal-header flex items-start gap-1 sm:gap-2 mb-1 sm:mb-2">
                  <div class="modal-icon flex h-6 sm:h-8 w-6 sm:w-8 items-center justify-center rounded-full bg-blue-100">
                    <i class="fa fa-copy text-blue-600 text-base sm:text-lg"></i>
                  </div>
                  <div class="modal-title-section">
                    <DialogTitle as="h3" class="modal-title text-xs sm:text-sm font-semibold text-gray-900">Copier une semaine</DialogTitle>
                    <p class="modal-description text-xs sm:text-sm text-gray-500">Sélectionnez la semaine à copier dans la semaine actuelle.</p>
                  </div>
                </div>
                <div class="modal-actions flex gap-1 sm:gap-2">
                  <button type="button" @click="copyPreviousWeek" class="btn btn-primary flex-1 px-1 sm:px-2 py-1 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-all" :disabled="timesheetsStore.loading || clientsStore.loading">
                    Semaine précédente
                  </button>
                  <button type="button" @click="showCopyModal = false" class="btn btn-secondary flex-1 px-1 sm:px-2 py-1 text-xs sm:text-sm font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded transition-all">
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
import { subWeeks, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Dialog } from '@headlessui/vue'
import { DialogPanel } from '@headlessui/vue'
import { DialogTitle } from '@headlessui/vue'
import { TransitionChild } from '@headlessui/vue'
import { TransitionRoot } from '@headlessui/vue'
import { Trash2 } from 'lucide-vue-next'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import TimesheetCell from './TimesheetCell.vue'
import CreateTimesheetHeader from '../../components/timesheets/CreateTimesheetHeader.vue'
import type { TimesheetEntry, TimesheetInput } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'
import { useRouter } from 'vue-router'

const toastStore = useToastStore()
const timesheetsStore = useTimesheetStore()
const clientsStore = useClientStore()
const showCopyModal = ref(false)
const globalComment = ref('')
const selectedClientId = ref<number | null>(null)
const clientSelect = ref<HTMLSelectElement | null>(null)

const router = useRouter()

interface TimesheetRow {
  client_id: number | null
  entries: { [key: string]: TimesheetEntry }
}

const timesheetRows = ref<TimesheetRow[]>([])

const filteredClients = computed(() => {
  return clientsStore.clients?.filter(c => c.spontaneous === false) || []
})

const handleClientSelection = (clientId: number) => {
  if (!timesheetRows.value.some(row => row.client_id === clientId)) {
    addTimesheetRowForClient(clientId)
  }
  selectedClientId.value = clientId
  if (clientSelect.value && clientSelect.value.value !== clientId.toString()) {
    const $select = $(clientSelect.value)
    $select.off('change.select2')
    clientSelect.value.value = clientId.toString()
    $select.trigger('change.select2')
    $select.on('change.select2', function(e) {
      const newClientId = parseInt(e.target.value)
      if (newClientId) handleClientSelection(newClientId)
    }) // Réactiver l'événement
  }
}

const navigateToTimesheets = () => {
  router.push({ name: 'Timesheets' })
}

const addTimesheetRowForClient = (clientId: number) => {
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
          hourly_rate: Number(client.hourly_rate) || 0,
          total: dailyHours * (Number(client.hourly_rate) || 0),
          is_billable: true,
          status: 'draft',
          start_time: '09:00',
          end_time: '17:00'
        }
      }
    })
    timesheetRows.value.push(row)
  }
}

const removeTimesheetRow = (index: number) => {
  if (timesheetRows.value.length > 0) {
    timesheetRows.value.splice(index, 1)
  }
}

const getEntryForDay = (rowIndex: number, date: string): TimesheetEntry | null => {
  const row = timesheetRows.value[rowIndex]
  return row.entries[date] || null
}

const getClientHourlyRate = (clientId: number | null): number => {
  return Number(clientsStore.clients.find(c => c.id === clientId)?.hourly_rate) || 0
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

const getClientName = (clientId: number): string | undefined => {
  return clientsStore.clients.find(c => c.id === clientId)?.name
}

const updateEntry = (entryData: TimesheetEntry) => {
  const rowIndex = timesheetRows.value.findIndex(row => row.client_id === entryData.client_id)
  if (rowIndex > -1) {
    timesheetRows.value[rowIndex].entries[entryData.date] = entryData
  }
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
        }))
      const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0)
      return {
        client_id: row.client_id!,
        date: timesheetsStore.currentWeekStart.toISOString().split('T')[0],
        hours: totalHours,
        description: row.entries[timesheetsStore.weekDays[0].date]?.description || '',
        global_comment: globalComment.value,
        status: 'draft',
        start_time: '09:00',
        end_time: '17:00',
        is_billable: entries.every(entry => entry.is_billable),
        entries: entries
      }
    })
  await timesheetsStore.saveBatchEntries(timesheetsData)
  toastStore.showToast('Feuille de temps créée avec succès !', 'success')
  await fetchData()
  router.push({ name: 'Timesheets' })
}

const copyPreviousWeek = async () => {
  const sourceWeek = subWeeks(timesheetsStore.currentWeekStart, 1);
  const targetWeek = timesheetsStore.currentWeekStart;
  const clientId = selectedClientId.value;

  if (!clientId) {
    toastStore.showToast('Veuillez sélectionner un client', 'error');
    return;
  }

  try {
    const copiedData = await timesheetsStore.copyWeek(sourceWeek, targetWeek, clientId);
    if (copiedData && copiedData.entries && copiedData.entries.length > 0) {
      // Mettre à jour timesheetRows avec les données copiées
      const row: TimesheetRow = { client_id: clientId, entries: {} };
      timesheetsStore.weekDays.forEach(day => {
        const entry = copiedData.entries.find(e => e.date === day.date) || {
          client_id: clientId,
          date: day.date,
          hours: 0,
          hourly_rate: getClientHourlyRate(clientId),
          total: 0,
          is_billable: true,
          status: 'draft',
          start_time: '09:00',
          end_time: '17:00'
        };
        row.entries[day.date] = entry;
      });

      // Remplacer ou ajouter la ligne pour ce client
      const existingRowIndex = timesheetRows.value.findIndex(row => row.client_id === clientId);
      if (existingRowIndex > -1) {
        timesheetRows.value[existingRowIndex] = row;
      } else {
        timesheetRows.value.push(row);
      }

      showCopyModal.value = false;
      toastStore.showToast('Semaine copiée avec succès !', 'success');
    } else {
      toastStore.showToast('Aucune feuille de temps trouvée pour la semaine source', 'error');
      showCopyModal.value = false;
    }
  } catch (error) {
    toastStore.showToast('Une erreur est survenue lors de la copie de la semaine', 'error');
    showCopyModal.value = false;
    console.error('Copy week error:', error);
  }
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
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
}

const formatWeekRange = (startDate: Date, endDate: Date): string => {
  const start = format(startDate, 'd MMMM', { locale: fr })
  const end = format(endDate, 'd MMMM', { locale: fr })
  return `${start} - ${end}`
}

onMounted(async () => {
  await fetchData()
  initializeSelect2()
  if (filteredClients.value.length > 0 && !selectedClientId.value) {
    const firstClientId = filteredClients.value[0].id
    handleClientSelection(firstClientId)
  }
})

watch(() => timesheetsStore.currentWeek, async () => {
  await fetchData()
  if (filteredClients.value.length > 0 && !selectedClientId.value) {
    const firstClientId = filteredClients.value[0].id
    handleClientSelection(firstClientId)
  }
})

const initializeSelect2 = () => {
  if (clientSelect.value) {
    const $select = $(clientSelect.value)
    $select.select2({
      placeholder: "Rechercher un client",
      allowClear: true,
      width: '50%'
    }).on('change', function(e) {
      const clientId = parseInt(e.target.value)
      if (clientId) handleClientSelection(clientId)
    })
  }
}
</script>

<style scoped>
.btn {
  @apply px-2 sm:px-3 py-1 rounded transition-colors duration-200;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700;
}

.btn-primary:disabled {
  @apply bg-blue-400 cursor-not-allowed;
}

.btn-secondary {
  @apply bg-gray-200 text-gray-700 hover:bg-gray-300;
}

.btn-secondary:disabled {
  @apply bg-gray-100 cursor-not-allowed;
}

.navigation-bar {
  margin-bottom: 1rem;
}

.timesheet-grid {
  overflow-x: auto;
}

.grid-header-row, .timesheet-row, .weekly-totals-row {
  display: grid;
  grid-template-columns: 1fr repeat(7, minmax(50px,1fr)) minmax(80px,1fr);
}

@media (min-width: 640px) {
  .grid-header-row, .timesheet-row, .weekly-totals-row {
    grid-template-columns: 1fr repeat(7, minmax(80px,1fr)) minmax(100px,1fr);
  }
}

@media (min-width: 1024px) {
  .grid-header-row, .timesheet-row, .weekly-totals-row {
    grid-template-columns: 1fr repeat(7, minmax(100px,1fr)) minmax(120px,1fr);
  }
}

.client-column-header, .day-column-header, .total-column-header {
  padding: 0.5rem 1rem;
}

.total-column {
  padding: 0.25rem 0.5rem;
  text-align: center;
}

/* Ajout de styles pour les barres verticales */
.client-column-header,
.day-column-header,
.total-column-header,
.client-column,
.day-column,
.total-column {
  border-right: 1px solid;
  border-color: theme('colors.gray.300');
}

.client-column-header:last-child,
.day-column-header:last-child,
.total-column-header:last-child,
.client-column:last-child,
.day-column:last-child,
.total-column:last-child {
  border-right: none;
}

.dark .client-column-header,
.dark .day-column-header,
.dark .total-column-header,
.dark .client-column,
.dark .day-column,
.dark .total-column {
  border-color: theme('colors.gray.500');
}
</style>