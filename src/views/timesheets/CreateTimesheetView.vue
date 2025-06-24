
<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <h1 class="text-3xl font-bold text-gray-900 tracking-tight mb-6">Créer une Feuille de Temps</h1>

    <form @submit.prevent="saveTimesheet" class="bg-white shadow-sm rounded-lg p-6">
      <TimesheetForm v-model:timesheet="timesheet" :clients="clients" />

      <div class="mt-8 space-y-6">
        <h2 class="text-lg font-medium text-gray-900">Détails des Entrées</h2>
        <div v-for="(entry, index) in timesheet.entries" :key="index" class="border-t pt-4">
          <TimesheetEntryForm :index="index" :entry="entry" @remove-entry="removeEntry" />
        </div>
        <button @click="addEntry" type="button" class="btn-primary w-full sm:w-auto">Ajouter une Entrée</button>
      </div>

      <div v-if="error" class="mt-4 text-red-600 text-sm">{{ error }}</div>

      <div class="mt-8 flex justify-end gap-4">
        <button type="button" @click="copyPreviousWeek" class="btn-secondary" :disabled="!timesheet.date">
          Copier Semaine Précédente
        </button>
        <button type="submit" class="btn-primary">Enregistrer</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useClientStore } from '../../stores/clients'
import { useTimesheetStore } from '../../stores/timesheets'
import TimesheetForm from '../../components/timesheets/TimesheetForm.vue'
import TimesheetEntryForm from '../../components/timesheets/TimesheetEntryForm.vue'

const router = useRouter()
const clientStore = useClientStore()
const timesheetStore = useTimesheetStore()
const error = ref<string | null>(null)

const clients = computed(() => clientStore.clients)

const timesheet = reactive({
  client_id: '',
  date: new Date().toISOString().split('T')[0],
  hours: 0,
  description: '',
  global_comment: '',
  status: 'draft',
  project_name: '',
  start_time: '',
  end_time: '',
  week_start: '',
  week_end: '',
  is_billable: true,
  entries: [{ date: '', project_name: '', description: '', hours: 0, hourly_rate: 50.0, total: 0, is_billable: true, status: 'draft', start_time: '', end_time: '' }]
})

const addEntry = () => {
  timesheet.entries.push({ date: '', project_name: '', description: '', hours: 0, hourly_rate: 50.0, total: 0, is_billable: true, status: 'draft', start_time: '', end_time: '' })
}

const removeEntry = (index: number) => {
  timesheet.entries.splice(index, 1)
}

const saveTimesheet = async () => {
  if (!timesheet.client_id || !timesheet.date || timesheet.entries.length === 0) {
    error.value = 'Veuillez remplir les champs obligatoires (Client, Date, et au moins une entrée).'
    return
  }

  const payload = {
    client_id: parseInt(timesheet.client_id),
    date: timesheet.date,
    hours: timesheet.hours,
    description: timesheet.description,
    global_comment: timesheet.global_comment,
    status: timesheet.status,
    project_name: timesheet.project_name,
    start_time: timesheet.start_time,
    end_time: timesheet.end_time,
    week_start: timesheet.week_start,
    week_end: timesheet.week_end,
    is_billable: timesheet.is_billable,
    entries: timesheet.entries.map(entry => ({
      client_id: parseInt(timesheet.client_id),
      date: entry.date,
      project_name: entry.project_name,
      description: entry.description,
      hours: entry.hours,
      hourly_rate: entry.hourly_rate,
      total: entry.total,
      is_billable: entry.is_billable,
      status: entry.status,
      start_time: entry.start_time,
      end_time: entry.end_time
    }))
  }

  try {
    const newTimesheet = await timesheetStore.createTimesheet(payload)
    if (newTimesheet) {
      router.push('/timesheets')
    } else {
      error.value = 'Échec de l\'enregistrement. Vérifiez les données ou contactez le support.'
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Une erreur est survenue lors de l\'enregistrement.'
    console.error('Erreur détaillée:', err)
  }
}

const copyPreviousWeek = async () => {
  if (!timesheet.date) return
  const fromDate = new Date(timesheet.date)
  fromDate.setDate(fromDate.getDate() - 7)
  const toDate = timesheet.date
  await timesheetStore.copyPreviousWeek(0, fromDate.toISOString().split('T')[0], toDate)
}

onMounted(async () => {
  await clientStore.fetchClients()
})
</script>

<style scoped>
.btn-primary {
  @apply inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500;
}
.btn-secondary {
  @apply inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
}
</style>

