
<template>
  <div class="space-y-6">
    <CalenderHearder :disabled="timesheetStore.loading" @add-time="showQuickTimeModal = true" />
    <CalenderNavigation
      :selected-week="selectedWeek"
      :total-hours="totalHoursThisWeek"
      :total-amount="totalAmountThisWeek"
      :loading="timesheetStore.loading"
      @navigate="navigateWeek"
      @go-to-current="goToCurrentWeek"
      @week-change="onWeekChange"
    />
    <ClientTabs
      :clients="activeClients"
      :selected-client-id="selectedClientId"
      :disabled="timesheetStore.loading"
      :loading="timesheetStore.loading"
      @select-client="selectClient"
    />
    <TimesheetCalendar
      v-if="selectedClientId"
      :client="selectedClient"
      :timesheet="currentTimesheet"
      :week-days="weekDays"
      :loading="timesheetStore.loading"
      :editing-entry="editingEntry"
      :edit-form="editForm"
      @start-new-entry="startNewEntry"
      @start-edit-entry="startEditEntry"
      @save-entry="saveEntry"
      @copy-previous-week="copyPreviousWeek"
      @generate-invoice="generateInvoice"
    />
    <QuickTimeModal
      :visible="showQuickTimeModal"
      :clients="activeClients"
      :form="quickTimeForm"
      :loading="timesheetStore.loading"
      @close="showQuickTimeModal = false"
      @add-time="addQuickTime"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import { useCalendarStore } from '../../stores/calendars'
import { useRouter } from 'vue-router'
import CalenderHearder from '../../components/calendars/CalenderHearder.vue'
import CalenderNavigation from '../../components/calendars/CalendarNavigation.vue'
import ClientTabs from '../../components/calendars/ClientTabs.vue'
import TimesheetCalendar from '../../components/calendars/TimesheetCalendar.vue'
import QuickTimeModal from '../../components/calendars/QuickTimeModal.vue'
import type { TimesheetEntry } from '../../stores/timesheets'
import type { Client } from '../../stores/clients'
import type { TimesheetCreateData } from '../../stores/timesheets'

const router = useRouter()
const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()
const calendarStore = useCalendarStore()

const selectedClientId = ref<number | null>(null)
const showQuickTimeModal = ref(false)
const editingEntry = ref<number | null>(null)
const editForm = reactive<Pick<TimesheetEntry, 'hours' | 'hourly_rate' | 'description' | 'project_name' | 'is_billable'>>({
  hours: 0,
  hourly_rate: 0,
  description: '',
  project_name: '',
  is_billable: true,
})
const quickTimeForm = ref({
  client_id: '',
  date: '',
  startTime: undefined as string | undefined,
  endTime: undefined as string | undefined,
  hours: 0,
  hourly_rate: 75.00,
  description: '',
  project_name: '',
  is_billable: true,
  total: 0,
})

const selectedWeek = computed(() => timesheetStore.selectedWeek)
const currentTimesheet = computed(() => timesheetStore.currentTimesheet)
const totalHoursThisWeek = computed(() => timesheetStore.totalHoursThisWeek)
const totalAmountThisWeek = computed(() => timesheetStore.totalAmountThisWeek)
const activeClients = computed(() =>
  clientStore.clients.filter((client: Client) => client.contract_start_date && new Date(client.contract_start_date) <= new Date())
)
const selectedClient = computed(() => activeClients.value.find(c => c.id === selectedClientId.value))
const weekDays = computed(() =>
  timesheetStore.getWeekDates(selectedWeek.value).map(date => ({
    date,
    name: new Date(date).toLocaleDateString('fr-CA', { weekday: 'short' }),
  }))
)

const navigateWeek = (direction: 'prev' | 'next') => timesheetStore.navigateWeek(direction)
const goToCurrentWeek = () => timesheetStore.setSelectedWeek(timesheetStore.getCurrentWeekStart())
const onWeekChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const [year, week] = target.value.split('-W')
  const date = new Date(parseInt(year), 0, 1 + (parseInt(week) - 1) * 7)
  const day = date.getDay()
  const diff = date.getDate() - day + (day === 0 ? -6 : 1)
  timesheetStore.setSelectedWeek(new Date(date.setDate(diff)).toISOString().split('T')[0])
}

const selectClient = async (clientId: number) => {
  selectedClientId.value = clientId
  await initializeTimesheetWeek(clientId)
  await loadTimesheetForWeek(clientId, selectedWeek.value)
}

const loadTimesheetForWeek = async (clientId: number, weekStart: string) => {
  await timesheetStore.fetchTimesheetForWeek(clientId, weekStart)
}

const startNewEntry = (date: string) => {
  if (!selectedClientId.value) return
  showQuickTimeModal.value = true
  quickTimeForm.value = {
    client_id: selectedClientId.value.toString(),
    date,
    startTime: undefined,
    endTime: undefined,
    hours: 0,
    hourly_rate: selectedClient.value?.hourly_rate || 75.00,
    description: '',
    project_name: '',
    is_billable: true,
    total: 0,
  }
}

const startEditEntry = (entry: TimesheetEntry) => {
  editingEntry.value = entry.id || null
  Object.assign(editForm, {
    hours: entry.hours,
    hourly_rate: entry.hourly_rate,
    description: entry.description || '',
    project_name: entry.project_name || '',
    is_billable: entry.is_billable,
  })
}

const saveEntry = async () => {
  if (!editingEntry.value || !currentTimesheet.value) return
  const updatedEntry = {
    hours: editForm.hours,
    hourly_rate: editForm.hourly_rate,
    total: editForm.hours * editForm.hourly_rate,
    description: editForm.description,
    project_name: editForm.project_name,
    is_billable: editForm.is_billable,
  }
  await timesheetStore.updateEntry(currentTimesheet.value.id, editingEntry.value, updatedEntry)
  editingEntry.value = null
  await loadTimesheetForWeek(selectedClientId.value!, selectedWeek.value)
}

const addQuickTime = async () => {
  console.log('Événement add-time reçu, données:', quickTimeForm.value)
  if (!quickTimeForm.value.client_id || quickTimeForm.value.hours <= 0 || quickTimeForm.value.hourly_rate <= 0) {
    console.error('Validation échouée - Données invalides:', quickTimeForm.value)
    return
  }

  const clientId = parseInt(quickTimeForm.value.client_id, 10)
  const entry: Omit<TimesheetEntry, 'id' | 'timesheet_id'> = {
    date: quickTimeForm.value.date,
    client_id: clientId,
    description: quickTimeForm.value.description.trim(),
    hours: quickTimeForm.value.hours,
    hourly_rate: quickTimeForm.value.hourly_rate,
    total: quickTimeForm.value.total || quickTimeForm.value.hours * quickTimeForm.value.hourly_rate,
    is_billable: quickTimeForm.value.is_billable,
    project_name: quickTimeForm.value.project_name || undefined,
  }

  try {
    console.log('Tentative d\'ajout d\'entrée avec timesheetId:', currentTimesheet.value?.id, 'Données:', entry)
    if (!currentTimesheet.value) {
      console.warn('Aucune feuille de temps chargée. Chargement forcé...')
      await loadTimesheetForWeek(clientId, quickTimeForm.value.date)
      if (!currentTimesheet.value) {
        console.log('Création d\'une nouvelle feuille de temps...')
        const timesheetData: TimesheetCreateData = {
          client_id: clientId,
          date: quickTimeForm.value.date,
          hours: 0,
          description: 'Feuille créée automatiquement',
          entries: [],
        }
        const newTimesheet = await timesheetStore.createTimesheet(timesheetData)
        if (newTimesheet) {
         // timesheetStore.currentTimesheet.value = newTimesheet
        } else {
          throw new Error('Échec de la création de la feuille')
        }
      }
    }

    // Vérification finale avant appel à addEntry
    if (!currentTimesheet.value) {
      throw new Error('Aucune feuille de temps valide après chargement/création')
    }

    const result = await timesheetStore.addEntry(currentTimesheet.value.id, entry)
    if (result) {
      console.log('Entrée ajoutée avec succès:', result)
      showQuickTimeModal.value = false
      quickTimeForm.value = {
        client_id: '',
        date: '',
        startTime: undefined,
        endTime: undefined,
        hours: 0,
        hourly_rate: 75.00,
        description: '',
        project_name: '',
        is_billable: true,
        total: 0,
      }
      await loadTimesheetForWeek(clientId, selectedWeek.value)
    } else {
      throw new Error('Aucune réponse valide de l\'API')
    }
  } catch (error) {
    console.error('Erreur lors de l\'ajout:', error)
    if (error instanceof Error) console.error('Détails:', error.message)
  }
}

const copyPreviousWeek = async () => {
  if (!currentTimesheet.value) return
  if (confirm('Copier les entrées de la semaine précédente ?')) {
    const prevWeekStart = new Date(selectedWeek.value)
    prevWeekStart.setDate(prevWeekStart.getDate() - 7)
    const copied = await timesheetStore.copyPreviousWeek(currentTimesheet.value.id, prevWeekStart.toISOString().split('T')[0], selectedWeek.value)
    if (copied) await loadTimesheetForWeek(selectedClientId.value!, selectedWeek.value)
  }
}

const generateInvoice = async () => {
  if (!currentTimesheet.value) return
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateInvoiceFromTimesheet(currentTimesheet.value.id, currentTimesheet.value.client_id)
    if (invoice) {
      alert(`Facture générée avec succès (ID: ${invoice.id})`)
      await loadTimesheetForWeek(selectedClientId.value!, selectedWeek.value)
      router.push(`/invoices/${invoice.id}`)
    }
  }
}

const refreshData = async () => {
  await Promise.all([calendarStore.fetchEvents(), clientStore.fetchClients(), timesheetStore.fetchTimesheets()])
}

const initializeTimesheetWeek = async (clientId: number) => {
  const contractStart = await clientStore.fetchContractStartDate(clientId)
  if (contractStart) {
    timesheetStore.setSelectedWeek(contractStart)
  } else {
    timesheetStore.setSelectedWeek(timesheetStore.getCurrentWeekStart())
  }
}

onMounted(async () => {
  await refreshData()
  if (activeClients.value.length > 0) {
    selectedClientId.value = activeClients.value[0].id
    await initializeTimesheetWeek(activeClients.value[0].id)
    await loadTimesheetForWeek(activeClients.value[0].id, selectedWeek.value)
  }
})

watch(selectedWeek, async (newWeek) => {
  if (selectedClientId.value) await loadTimesheetForWeek(selectedClientId.value, newWeek)
})
</script>