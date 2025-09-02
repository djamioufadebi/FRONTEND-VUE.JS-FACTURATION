<template>
  <div class="timesheets-page min-h-screen bg-gray-100 sm:p-2 md:p-3">
    <!-- Header -->
    <CreateTimesheetHeader />
    <!-- Timesheet Calendar -->
    <div class="timesheet-calendar-card bg-white rounded-lg shadow sm:p-2 md:p-3 mb-2 sm:mb-4">
      <!-- Client Selector -->
      <ClientSelector class="mb-2" @client-selected="handleClientSelection" />
      <!-- Calendar -->
      <FullCalendar
        :options="calendarOptions"
        ref="fullCalendar"
        @eventClick="handleEventClick"
      />
      <!-- Edit Panel -->
      <transition name="fade">
        <div v-if="selectedEvent" class="edit-panel bg-white rounded-lg shadow-lg p-3 mt-2 border border-gray-200">
          <h3 v-if="selectedEvent" class="text-sm font-semibold text-gray-900 mb-2">
            Modifier les heures - {{ selectedEvent.event.title }} ({{ selectedEvent.event.startStr }})
          </h3>
          <form @submit.prevent="saveEditedEntry" class="space-y-3">
            <div class="form-group">
              <label class="block text-xs font-medium text-gray-700">Heures</label>
              <input
                v-model.number="editedEntry.hours"
                type="number"
                step="0.25"
                min="0"
                max="24"
                @input="(e) => validateHours(Number((e.target as HTMLInputElement).value))"
                class="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-500': validationErrors.hours }"
              />
              <span v-if="validationErrors.hours" class="text-xs text-red-500">{{ validationErrors.hours }}</span>
            </div>
            <div class="form-group">
              <label class="block text-xs font-medium text-gray-700">Horaires</label>
              <div class="flex gap-2">
                <input
                  v-model="editedEntry.start_time"
                  type="time"
                  class="w-1/2 px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  @change="calculateHoursFromTime"
                />
                <input
                  v-model="editedEntry.end_time"
                  type="time"
                  class="w-1/2 px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  @change="calculateHoursFromTime"
                />
              </div>
            </div>
            <div class="form-actions flex justify-end gap-2">
              <button type="submit" class="btn btn-primary px-3 py-1 text-xs" :disabled="saving">
                <Save class="w-4 h-4 mr-1" /> Sauver
              </button>
              <button type="button" @click="cancelEdit" class="btn btn-secondary px-3 py-1 text-xs">
                <X class="w-4 h-4 mr-1" /> Annuler
              </button>
            </div>
          </form>
        </div>
      </transition>
      <!-- Global Comment -->
      <div class="mt-2">
        <label class="block text-xs sm:text-sm font-medium text-gray-700">Commentaire global</label>
        <textarea
          v-model="globalComment"
          class="w-full px-2 sm:px-3 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
          rows="2"
          placeholder="Ajoutez un commentaire pour la semaine..."
        ></textarea>
      </div>
      <!-- Footer Actions -->
      <div class="footer-actions flex flex-col sm:flex-row gap-1 sm:gap-2 mt-2 sm:mt-3">
        <button
          @click="showCopyModal = true"
          :disabled="timesheetsStore.loading || clientsStore.loading"
          class="btn btn-secondary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium w-full sm:w-auto"
        >
          <i class="fas fa-copy"></i>
          <span v-if="timesheetsStore.loading || clientsStore.loading" class="animate-pulse">Chargement...</span>
          <span v-else>Copier semaine</span>
        </button>
        <button
          @click="saveWeek"
          :disabled="timesheetsStore.saving || !activeClients.length"
          class="btn btn-primary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium w-full sm:w-auto"
        >
          <i class="fas fa-save"></i>
          <span v-if="timesheetsStore.saving" class="animate-pulse">Sauvegarde...</span>
          <span v-else>Sauvegarder</span>
        </button>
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
          <div class="flex min-h-full items-center justify-center p-2 sm:p-3 text-center">
            <TransitionChild
              as="template"
              enter="ease-out duration-300"
              enter-from="opacity-0 translate-y-4 sm:scale-95"
              enter-to="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leave-from="opacity-100 translate-y-0 sm:scale-100"
              leave-to="opacity-0 translate-y-4 sm:scale-95"
            >
              <DialogPanel class="modal-panel bg-white rounded-lg p-2 sm:p-3 text-left shadow w-full max-w-xs sm:max-w-sm transform transition-all">
                <div class="modal-header flex items-start gap-1 sm:gap-2 mb-1 sm:mb-2">
                  <div class="modal-icon flex h-6 sm:h-8 w-6 sm:w-8 items-center justify-center rounded-full bg-blue-100">
                    <i class="fa fa-copy text-blue-600 text-base sm:text-lg"></i>
                  </div>
                  <div class="modal-title-section">
                    <DialogTitle as="h3" class="modal-title text-xs sm:text-sm font-semibold text-gray-900">Copier une semaine</DialogTitle>
                    <p class="modal-description text-xs text-gray-500">Sélectionnez la semaine à copier dans la semaine actuelle.</p>
                  </div>
                </div>
                <div class="modal-actions flex gap-1 sm:gap-2">
                  <button
                    type="button"
                    @click="copyPreviousWeek"
                    class="btn btn-primary flex-1 px-1 sm:px-2 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-all"
                    :disabled="timesheetsStore.loading || clientsStore.loading"
                  >
                    Semaine précédente
                  </button>
                  <button
                    type="button"
                    @click="showCopyModal = false"
                    class="btn btn-secondary flex-1 px-1 sm:px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded transition-all"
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
import { subWeeks } from 'date-fns'
import { Dialog } from '@headlessui/vue'
import { DialogPanel } from '@headlessui/vue'
import { DialogTitle } from '@headlessui/vue'
import { TransitionChild } from '@headlessui/vue'
import { TransitionRoot } from '@headlessui/vue'
import { Save, X } from 'lucide-vue-next'
import FullCalendar from '@fullcalendar/vue3'
import type { EventClickArg, EventDropArg } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
// import TimesheetCell from './TimesheetCell.vue'
import CreateTimesheetHeader from '../../components/timesheets/CreateTimesheetHeader.vue'
import ClientSelector from './ClientSelector.vue'
import type { TimesheetEntry } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'
import { useRouter } from 'vue-router'

const toastStore = useToastStore()
const timesheetsStore = useTimesheetStore()
const clientsStore = useClientStore()
const showCopyModal = ref(false)
const globalComment = ref('')
const selectedEvent = ref<EventClickArg | null>(null)
const editedEntry = ref<TimesheetEntry>({
  client_id: 0,
  date: '',
  hours: 7,
  hourly_rate: 0,
  total: 0,
  is_billable: true,
  status: 'draft',
  start_time: '09:00',
  end_time: '17:00'
})
const saving = ref(false)
const validationErrors = ref<{ hours?: string }>({})
const fullCalendar = ref<InstanceType<typeof FullCalendar> | null>(null)

const router = useRouter()

const activeClients = computed(() => clientsStore.clients?.filter(client => client.status === 'active') || [])

const calendarOptions = computed(() => ({
  plugins: [dayGridPlugin, interactionPlugin],
  initialView: 'customWeek',
  customButtons: {
    prevWeek: {
      text: 'Semaine précédente',
      click: () => { timesheetsStore.previousWeek(); fetchData(); }
    },
    nextWeek: {
      text: 'Semaine suivante',
      click: () => { timesheetsStore.nextWeek(); fetchData(); }
    },
    currentWeek: {
      text: 'Semaine actuelle',
      click: () => { timesheetsStore.goToCurrentWeek(); fetchData(); }
    }
  },
  headerToolbar: {
    left: 'prevWeek',
    center: 'title',
    right: 'nextWeek currentWeek'
  },
  titleFormat: { year: 'numeric', month: 'long', day: 'numeric' } as const,
  dayCellContent: (args: { dayNumberText: string }) => ({ html: `<span class="day-number">${args.dayNumberText.replace(' ', '')}</span>` }),
  events: activeClients.value.flatMap(client => {
    return timesheetsStore.weekDays.map(day => ({
      id: `${client.id}-${day.date}`,
      clientId: client.id,
      title: client.name,
      start: day.date,
      end: day.date,
      editable: true,
      durationEditable: false,
      allDay: false,
      backgroundColor: '#2563eb',
      borderColor: '#2563eb',
      textColor: '#ffffff',
      classNames: ['client-event'],
      extendedProps: {
        hours: 7,
        hourlyRate: client.hourly_rate || 0,
        total: 7 * (client.hourly_rate || 0)
      }
    }))
  }),
  eventClick: handleEventClick,
  eventDrop: handleEventDrop,
  height: 'auto',
  dayMaxEvents: true,
  weekends: true,
  firstDay: 0,
  views: {
    customWeek: {
      type: 'dayGrid',
      duration: { days: 7 },
      buttonText: 'Semaine'
    }
  }
}))

const timesheetRows = ref<{ client_id: number }[]>([])


const handleClientSelection = (clientId: number) => {
  if (!activeClients.value.some(c => c.id === clientId)) return
  timesheetRows.value = [{ client_id: clientId }]
}

const handleEventClick = (info: EventClickArg) => {
  selectedEvent.value = info
  const event = info.event
  editedEntry.value = {
    ...timesheetsStore.entries.find(e => e.client_id === event.extendedProps.clientId && e.date === event.startStr) || {
      client_id: event.extendedProps.clientId,
      date: event.startStr,
      hours: event.extendedProps.hours,
      hourly_rate: event.extendedProps.hourlyRate,
      total: event.extendedProps.total,
      is_billable: true,
      status: 'draft',
      start_time: '09:00',
      end_time: '17:00'
    }
  }
  info.jsEvent.preventDefault()
}

const handleEventDrop = (info: EventDropArg) => {
  const event = info.event
  const newHours = parseFloat(prompt('Entrez les nouvelles heures (0-24) :', event.extendedProps.hours.toString()) || '0')
  if (newHours >= 0 && newHours <= 24 && validateHours(newHours)) {
    event.setExtendedProp('hours', newHours)
    event.setExtendedProp('total', newHours * event.extendedProps.hourlyRate)
    saveEditedEntry()
  }
}

const validateHours = (hours: number) => {
  validationErrors.value = {}
  if (hours < 0 || hours > 24) {
    validationErrors.value.hours = 'Les heures doivent être entre 0 et 24.'
    return false
  }
  return true
}

const calculateHoursFromTime = () => {
  if (editedEntry.value.start_time && editedEntry.value.end_time) {
    const start = new Date(`2000-01-01T${editedEntry.value.start_time}:00`)
    const end = new Date(`2000-01-01T${editedEntry.value.end_time}:00`)
    if (end > start) {
      const diffMs = end.getTime() - start.getTime()
      editedEntry.value.hours = Math.round((diffMs / (1000 * 60 * 60)) * 4) / 4
      editedEntry.value.total = editedEntry.value.hours * editedEntry.value.hourly_rate
    }
  }
}

const saveEditedEntry = async () => {
  if (!validateHours(editedEntry.value.hours)) return
  saving.value = true
  try {
    await timesheetsStore.saveEntry({ ...editedEntry.value, total: editedEntry.value.hours * editedEntry.value.hourly_rate })
    toastStore.showToast('Entrée mise à jour avec succès !', 'success')
    selectedEvent.value = null
    await fetchData()
  } catch (error) {
    toastStore.showToast('Erreur lors de la mise à jour.', 'error')
    console.error(error)
  } finally {
    saving.value = false
  }
}

const cancelEdit = () => {
  selectedEvent.value = null
  editedEntry.value = {
    client_id: 0,
    date: '',
    hours: 7,
    hourly_rate: 0,
    total: 0,
    is_billable: true,
    status: 'draft',
    start_time: '09:00',
    end_time: '17:00'
  }
}

const saveWeek = async () => {
  if (!activeClients.value.length) {
    toastStore.showToast('Aucun client actif à sauvegarder.', 'warning')
    return
  }
  saving.value = true
  try {
    const timesheetsData = activeClients.value.map(client => {
      const clientEntries = timesheetsStore.weekDays.map(day => {
        const entry = timesheetsStore.entries.find(e => e.client_id === client.id && e.date === day.date) || {
          client_id: client.id,
          date: day.date,
          hours: 7,
          hourly_rate: client.hourly_rate || 0,
          total: 7 * (client.hourly_rate || 0),
          is_billable: true,
          status: 'draft',
          start_time: '09:00',
          end_time: '17:00'
        }
        return entry
      })
      return {
        client_id: client.id,
        date: timesheetsStore.currentWeekStart.toISOString().split('T')[0],
        hours: clientEntries.reduce((sum, e) => sum + e.hours, 0),
        description: '',
        global_comment: globalComment.value,
        status: 'draft',
        start_time: '09:00',
        end_time: '17:00',
        is_billable: true,
        entries: clientEntries
      }
    })
    await timesheetsStore.saveBatchEntries(timesheetsData)
    toastStore.showToast('Feuille de temps sauvegardée avec succès !', 'success')
    router.push({ name: 'Timesheets' })
  } catch (error) {
    toastStore.showToast('Erreur lors de la sauvegarde.', 'error')
    console.error(error)
  } finally {
    saving.value = false
  }
}

const copyPreviousWeek = async () => {
  saving.value = true
  try {
    const previousWeek = subWeeks(timesheetsStore.currentWeekStart, 1)
    await timesheetsStore.copyWeek(previousWeek)
    toastStore.showToast('Semaine copiée avec succès !', 'success')
    showCopyModal.value = false
    await fetchData()
  } catch (error) {
    toastStore.showToast('Erreur lors de la copie.', 'error')
    console.error(error)
  } finally {
    saving.value = false
  }
}

const fetchData = async () => {
  saving.value = true
  try {
    await Promise.all([
      timesheetsStore.fetchTimesheets(),
      clientsStore.fetchClients({
        searchQuery: '',
        statusFilter: 'active',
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
    if (fullCalendar.value) {
      fullCalendar.value.getApi().gotoDate(timesheetsStore.currentWeekStart)
      fullCalendar.value.getApi().render()
    }
  } catch (error) {
    toastStore.showToast('Erreur lors du chargement des données.', 'error')
    console.error(error)
  } finally {
    saving.value = false
  }
}

//const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)

onMounted(async () => await fetchData())
watch(() => timesheetsStore.currentWeek, async () => await fetchData())
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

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

.client-event {
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
}

.client-event:hover {
  opacity: 0.8;
}

.edit-panel {
  position: relative;
  z-index: 10;
}
</style>