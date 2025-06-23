<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Créer une Feuille de Temps</h1>

    <form @submit.prevent="saveTimesheet" class="space-y-6">
      <!-- Informations générales -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label for="client_id" class="block text-sm font-medium text-gray-700">Client</label>
          <select v-model="timesheet.client_id" id="client_id" class="form-input w-full mt-1" required>
            <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
        <div>
          <label for="date" class="block text-sm font-medium text-gray-700">Date</label>
          <input v-model="timesheet.date" type="date" id="date" class="form-input w-full mt-1" required />
        </div>
      </div>

      <!-- Entrées de temps -->
      <div class="space-y-4">
        <h2 class="text-lg font-medium text-gray-900">Entrées</h2>
        <div v-for="(entry, index) in timesheet.entries" :key="index" class="bg-white p-4 rounded-lg shadow border">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label :for="'date_' + index" class="block text-sm font-medium text-gray-700">Date</label>
              <input v-model="entry.date" :id="'date_' + index" type="date" class="form-input w-full mt-1" required />
            </div>
            <div>
              <label :for="'project_' + index" class="block text-sm font-medium text-gray-700">Projet</label>
              <input v-model="entry.project_name" :id="'project_' + index" type="text" class="form-input w-full mt-1" />
            </div>
            <div>
              <label :for="'hours_' + index" class="block text-sm font-medium text-gray-700">Heures</label>
              <input v-model.number="entry.hours" :id="'hours_' + index" type="number" step="0.25" class="form-input w-full mt-1" required />
            </div>
            <div class="flex items-end gap-2">
              <button @click="removeEntry(index)" type="button" class="btn-secondary mt-6">Supprimer</button>
            </div>
          </div>
          <div class="mt-2">
            <label :for="'description_' + index" class="block text-sm font-medium text-gray-700">Description</label>
            <textarea v-model="entry.description" :id="'description_' + index" class="form-input w-full mt-1" rows="2"></textarea>
          </div>
        </div>
        <button @click="addEntry" type="button" class="btn-primary">Ajouter une entrée</button>
      </div>

      <!-- Actions -->
      <div class="flex justify-end gap-4">
        <button type="button" @click="copyPreviousWeek" class="btn-secondary">Copier semaine précédente</button>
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

const router = useRouter()
const clientStore = useClientStore()
const timesheetStore = useTimesheetStore()

const clients = computed(() => clientStore.clients)

const timesheet = reactive({
  client_id: '',
  date: new Date().toISOString().split('T')[0],
  entries: [{ date: '', project_name: '', description: '', hours: 0 }] as { date: string; project_name: string; description: string; hours: number }[]
})

const addEntry = () => {
  timesheet.entries.push({ date: '', project_name: '', description: '', hours: 0 })
}

const removeEntry = (index: number) => {
  timesheet.entries.splice(index, 1)
}

const saveTimesheet = async () => {
  if (!timesheet.client_id || !timesheet.date || timesheet.entries.length === 0) return
  const payload = {
    client_id: parseInt(timesheet.client_id),
    date: timesheet.date,
    entries: timesheet.entries.map(entry => ({
      client_id: parseInt(timesheet.client_id),
      date: entry.date,
      project_name: entry.project_name,
      description: entry.description,
      hours: entry.hours,
      hourly_rate: 50.0, // Valeur par défaut, à ajuster avec userStore
      total: entry.hours * 50.0,
      is_billable: true
    }))
  }
  try {
    await timesheetStore.createTimesheet(payload)
    router.push('/timesheets')
  } catch (err) {
    console.error('Erreur lors de l\'enregistrement:', err)
  }
}

const copyPreviousWeek = async () => {
  const fromDate = new Date(timesheet.date)
  fromDate.setDate(fromDate.getDate() - 7)
  const toDate = timesheet.date
  try {
    await timesheetStore.copyPreviousWeek(0, fromDate.toISOString().split('T')[0], toDate) // 0 comme placeholder, à ajuster
    // Mettre à jour timesheet.entries après copie (à implémenter dans le store)
  } catch (err) {
    console.error('Erreur lors de la copie:', err)
  }
}

onMounted(async () => {
  await clientStore.fetchClients()
})
</script>

<style scoped>
.form-input {
  @apply border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500;
}
.btn-primary {
  @apply inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500;
}
.btn-secondary {
  @apply inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500;
}
</style>