<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <h1 class="text-3xl font-bold text-gray-900 tracking-tight mb-6">Créer une Feuille de Temps</h1>

    <form @submit.prevent="saveTimesheet" class="bg-white shadow-sm rounded-lg p-6">
      <TimesheetForm v-model:timesheet="timesheet" :clients="clients" />
      <pre class="mt-4 text-sm text-gray-600">{{ JSON.stringify(timesheet, null, 2) }}</pre>

      <div class="mt-8 space-y-6">
        <h2 class="text-lg font-medium text-gray-900">Détails des Entrées</h2>
        <div v-for="(entry, index) in timesheet.entries" :key="index" class="border-t pt-4">
          <TimesheetEntryForm :index="index" :entry="entry" @update:entry="($event) => updateEntry(index, $event)" />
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
import { ref, reactive, onMounted, computed, watch, nextTick } from 'vue'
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

watch(() => ({ ...timesheet }), (newVal) => {
  console.log('Timesheet mis à jour dans CreateTimesheetView:', newVal)
}, { deep: true })

const addEntry = () => {
  timesheet.entries.push({ date: '', project_name: '', description: '', hours: 0, hourly_rate: 50.0, total: 0, is_billable: true, status: 'draft', start_time: '', end_time: '' })
  console.log('Nouvelle entrée ajoutée, timesheet.entries:', timesheet.entries)
}

const removeEntry = (index: number) => {
  timesheet.entries.splice(index, 1)
  console.log('Entrée supprimée, timesheet.entries:', timesheet.entries)
}

const updateEntry = (index: number, newEntry: any) => {
  console.log(`Mise à jour de l'entrée ${index} avec:`, newEntry)
  if (typeof newEntry === 'object' && newEntry !== null) {
    Object.assign(timesheet.entries[index], newEntry)
  } else {
    console.warn('Mise à jour ignorée: newEntry n\'est pas un objet', newEntry)
  }
}

const saveTimesheet = async () => {
  await nextTick() // Assure que toutes les mises à jour sont appliquées
  console.log('Timesheet avant validation (avant parsing):', timesheet)
  console.log('Timesheet avant validation (après parsing):', JSON.parse(JSON.stringify(timesheet)))

  if (!timesheet.client_id || timesheet.client_id === '') {
    error.value = 'Veuillez sélectionner un client.'
    console.log('Validation échouée: client_id est', timesheet.client_id)
    return
  }
  if (!timesheet.date || timesheet.date === '') {
    error.value = 'Veuillez sélectionner une date.'
    console.log('Validation échouée: date est', timesheet.date)
    return
  }
  if (timesheet.entries.length === 0 || !timesheet.entries.some(entry => entry.hours > 0 || entry.date)) {
    error.value = 'Veuillez ajouter au moins une entrée avec des heures ou une date valide.'
    console.log('Validation échouée: entrées invalides', timesheet.entries)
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
      date: entry.date || timesheet.date,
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
  console.log('Payload envoyé à l\'API:', payload)

  try {
    const newTimesheet = await timesheetStore.createTimesheet(payload)
    console.log('Réponse de l\'API:', newTimesheet)
    if (newTimesheet) {
      router.push('/timesheets')
    } else {
      error.value = 'Échec de l\'enregistrement. Vérifiez les données ou contactez le support.'
    }
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Une erreur est survenue lors de l\'enregistrement.'
    console.error('Erreur détaillée:', err.response?.data || err)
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
  console.log('Clients chargés:', clients.value)
})
</script>