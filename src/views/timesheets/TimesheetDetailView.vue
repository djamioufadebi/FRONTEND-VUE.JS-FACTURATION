<template>
  <div v-if="timesheetStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>
  
  <div v-else-if="timesheet" class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">
          Feuille de temps - {{ timesheetStore.formatWeekRange(timesheet.week_start) }}
        </h1>
        <p class="text-gray-600">{{ timesheet.total_hours }}h totales, {{ timesheet.total_billable_hours }}h facturables</p>
      </div>
      <div class="flex flex-col sm:flex-row gap-2">
        <button 
          v-if="timesheet.status === 'draft'"
          @click="copyPreviousWeek" 
          class="btn-secondary"
          :disabled="timesheetStore.loading"
        >
          <DocumentDuplicateIcon class="h-5 w-5 mr-2" />
          Copier semaine précédente
        </button>
        <button 
          v-if="timesheet.status === 'approved' && timesheet.total_billable_hours > 0"
          @click="generateInvoice" 
          class="btn-primary"
        >
          <DocumentTextIcon class="h-5 w-5 mr-2" />
          Générer facture
        </button>
      </div>
    </div>

    <!-- Week Overview -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-gray-900">{{ timesheet.total_hours }}h</div>
            <div class="text-sm text-gray-600">Heures totales</div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">{{ timesheet.total_billable_hours }}h</div>
            <div class="text-sm text-gray-600">Heures facturables</div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-primary-600">{{ formatCurrency(timesheet.total_amount) }}</div>
            <div class="text-sm text-gray-600">Montant total</div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="text-center">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                  :class="getStatusClass(timesheet.status)">
              {{ getStatusLabel(timesheet.status) }}
            </span>
            <div class="text-sm text-gray-600 mt-1">Statut</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Time Entries -->
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Entrées de temps</h3>
          <button @click="addNewEntry" class="btn-primary">
            <PlusIcon class="h-5 w-5 mr-2" />
            Ajouter une entrée
          </button>
        </div>
      </div>
      
      <div class="card-body">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="text-left py-3 px-4 font-medium text-gray-900">Date</th>
                <th class="text-left py-3 px-4 font-medium text-gray-900">Client</th>
                <th class="text-left py-3 px-4 font-medium text-gray-900">Projet</th>
                <th class="text-left py-3 px-4 font-medium text-gray-900">Description</th>
                <th class="text-center py-3 px-4 font-medium text-gray-900">Heures</th>
                <th class="text-center py-3 px-4 font-medium text-gray-900">Taux</th>
                <th class="text-center py-3 px-4 font-medium text-gray-900">Total</th>
                <th class="text-center py-3 px-4 font-medium text-gray-900">Facturable</th>
                <th class="text-center py-3 px-4 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(entry, index) in timesheet.entries" :key="entry.id || index" 
                  class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-3 px-4">
                  <input
                    v-if="editingEntry === index"
                    v-model="editForm.date"
                    type="date"
                    class="form-input text-sm"
                  />
                  <span v-else class="text-sm text-gray-900">{{ formatDate(entry.date) }}</span>
                </td>
                
                <td class="py-3 px-4">
                  <select
                    v-if="editingEntry === index"
                    v-model="editForm.client_id"
                    class="form-input text-sm"
                    @change="updateHourlyRate"
                  >
                    <option value="">Sélectionner</option>
                    <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
                      {{ client.name }}
                    </option>
                  </select>
                  <span v-else class="text-sm text-gray-900">{{ getClientName(entry.client_id) }}</span>
                </td>
                
                <td class="py-3 px-4">
                  <input
                    v-if="editingEntry === index"
                    v-model="editForm.project_name"
                    type="text"
                    class="form-input text-sm"
                    placeholder="Nom du projet"
                  />
                  <span v-else class="text-sm text-gray-900">{{ entry.project_name || '-' }}</span>
                </td>
                
                <td class="py-3 px-4">
                  <textarea
                    v-if="editingEntry === index"
                    v-model="editForm.description"
                    rows="2"
                    class="form-input text-sm"
                    placeholder="Description du travail"
                  ></textarea>
                  <span v-else class="text-sm text-gray-900">{{ entry.description }}</span>
                </td>
                
                <td class="py-3 px-4 text-center">
                  <input
                    v-if="editingEntry === index"
                    v-model.number="editForm.hours"
                    type="number"
                    min="0"
                    step="0.25"
                    class="form-input text-sm w-20"
                    @input="updateTotal"
                  />
                  <span v-else class="text-sm font-medium text-gray-900">{{ entry.hours }}h</span>
                </td>
                
                <td class="py-3 px-4 text-center">
                  <input
                    v-if="editingEntry === index"
                    v-model.number="editForm.hourly_rate"
                    type="number"
                    min="0"
                    step="0.01"
                    class="form-input text-sm w-24"
                    @input="updateTotal"
                  />
                  <span v-else class="text-sm text-gray-900">{{ formatCurrency(entry.hourly_rate) }}</span>
                </td>
                
                <td class="py-3 px-4 text-center">
                  <span class="text-sm font-medium text-gray-900">{{ formatCurrency(entry.total) }}</span>
                </td>
                
                <td class="py-3 px-4 text-center">
                  <input
                    v-if="editingEntry === index"
                    v-model="editForm.is_billable"
                    type="checkbox"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span v-else>
                    <CheckIcon v-if="entry.is_billable" class="h-5 w-5 text-green-500 mx-auto" />
                    <XMarkIcon v-else class="h-5 w-5 text-red-500 mx-auto" />
                  </span>
                </td>
                
                <td class="py-3 px-4 text-center">
                  <div v-if="editingEntry === index" class="flex items-center justify-center space-x-1">
                    <button @click="saveEntry" class="text-green-600 hover:text-green-900">
                      <CheckIcon class="h-4 w-4" />
                    </button>
                    <button @click="cancelEdit" class="text-gray-600 hover:text-gray-900">
                      <XMarkIcon class="h-4 w-4" />
                    </button>
                  </div>
                  <div v-else class="flex items-center justify-center space-x-1">
                    <button @click="editEntry(index)" class="text-primary-600 hover:text-primary-900">
                      <PencilIcon class="h-4 w-4" />
                    </button>
                    <button @click="deleteEntry(index)" class="text-red-600 hover:text-red-900">
                      <TrashIcon class="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
              
              <!-- New Entry Row -->
              <tr v-if="showNewEntryForm" class="border-b border-gray-100 bg-blue-50">
                <td class="py-3 px-4">
                  <input v-model="newEntry.date" type="date" class="form-input text-sm" />
                </td>
                <td class="py-3 px-4">
                  <select v-model="newEntry.client_id" class="form-input text-sm" @change="updateNewEntryRate">
                    <option value="">Sélectionner</option>
                    <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
                      {{ client.name }}
                    </option>
                  </select>
                </td>
                <td class="py-3 px-4">
                  <input v-model="newEntry.project_name" type="text" class="form-input text-sm" placeholder="Projet" />
                </td>
                <td class="py-3 px-4">
                  <textarea v-model="newEntry.description" rows="2" class="form-input text-sm" placeholder="Description"></textarea>
                </td>
                <td class="py-3 px-4">
                  <input v-model.number="newEntry.hours" type="number" min="0" step="0.25" class="form-input text-sm w-20" @input="updateNewEntryTotal" />
                </td>
                <td class="py-3 px-4">
                  <input v-model.number="newEntry.hourly_rate" type="number" min="0" step="0.01" class="form-input text-sm w-24" @input="updateNewEntryTotal" />
                </td>
                <td class="py-3 px-4 text-center">
                  <span class="text-sm font-medium">{{ formatCurrency(newEntry.total) }}</span>
                </td>
                <td class="py-3 px-4 text-center">
                  <input v-model="newEntry.is_billable" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                </td>
                <td class="py-3 px-4 text-center">
                  <div class="flex items-center justify-center space-x-1">
                    <button @click="saveNewEntry" class="text-green-600 hover:text-green-900">
                      <CheckIcon class="h-4 w-4" />
                    </button>
                    <button @click="cancelNewEntry" class="text-gray-600 hover:text-gray-900">
                      <XMarkIcon class="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div v-if="timesheet.entries.length === 0 && !showNewEntryForm" class="text-center py-8">
          <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-gray-500">Aucune entrée de temps</p>
          <button @click="addNewEntry" class="mt-2 btn-primary">
            Ajouter la première entrée
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <div v-else class="text-center py-8">
    <p class="text-gray-500">Feuille de temps introuvable</p>
    <router-link to="/timesheets" class="mt-4 btn-primary">
      Retour aux feuilles de temps
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import { useUserStore } from '../../stores/users'
import type { TimesheetEntry } from '../../stores/timesheets'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon,
  DocumentTextIcon,
  DocumentDuplicateIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()
const userStore = useUserStore()

const editingEntry = ref<number | null>(null)
const showNewEntryForm = ref(false)

const editForm = reactive({
  date: '',
  client_id: '',
  project_name: '',
  description: '',
  hours: 0,
  hourly_rate: 0,
  total: 0,
  is_billable: true
})

const newEntry = reactive({
  date: new Date().toISOString().split('T')[0],
  client_id: '',
  project_name: '',
  description: '',
  hours: 0,
  hourly_rate: 0,
  total: 0,
  is_billable: true
})

const timesheet = computed(() => timesheetStore.currentTimesheet)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
}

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

const getClientName = (clientId: number) => {
  const client = clientStore.clients.find(c => c.id === clientId)
  return client?.name || 'Client inconnu'
}

const addNewEntry = () => {
  showNewEntryForm.value = true
  // Set default hourly rate from user
  if (userStore.currentUser?.hourly_rate) {
    newEntry.hourly_rate = userStore.currentUser.hourly_rate
  }
}

const cancelNewEntry = () => {
  showNewEntryForm.value = false
  Object.assign(newEntry, {
    date: new Date().toISOString().split('T')[0],
    client_id: '',
    project_name: '',
    description: '',
    hours: 0,
    hourly_rate: userStore.currentUser?.hourly_rate || 0,
    total: 0,
    is_billable: true
  })
}

const updateNewEntryRate = () => {
  const client = clientStore.clients.find(c => c.id === parseInt(newEntry.client_id))
  if (client && userStore.currentUser?.hourly_rate) {
    newEntry.hourly_rate = userStore.currentUser.hourly_rate
  }
  updateNewEntryTotal()
}

const updateNewEntryTotal = () => {
  newEntry.total = newEntry.hours * newEntry.hourly_rate
}

const saveNewEntry = async () => {
  if (!timesheet.value) return
  
  const entryData = {
    ...newEntry,
    client_id: parseInt(newEntry.client_id)
  }
  
  const saved = await timesheetStore.addEntry(timesheet.value.id, entryData)
  if (saved) {
    cancelNewEntry()
  }
}

const editEntry = (index: number) => {
  if (!timesheet.value) return
  
  const entry = timesheet.value.entries[index]
  Object.assign(editForm, {
    date: entry.date,
    client_id: entry.client_id.toString(),
    project_name: entry.project_name || '',
    description: entry.description,
    hours: entry.hours,
    hourly_rate: entry.hourly_rate,
    total: entry.total,
    is_billable: entry.is_billable
  })
  editingEntry.value = index
}

const cancelEdit = () => {
  editingEntry.value = null
}

const updateHourlyRate = () => {
  const client = clientStore.clients.find(c => c.id === parseInt(editForm.client_id))
  if (client && userStore.currentUser?.hourly_rate) {
    editForm.hourly_rate = userStore.currentUser.hourly_rate
  }
  updateTotal()
}

const updateTotal = () => {
  editForm.total = editForm.hours * editForm.hourly_rate
}

const saveEntry = async () => {
  if (!timesheet.value || editingEntry.value === null) return
  
  const entry = timesheet.value.entries[editingEntry.value]
  const entryData = {
    ...editForm,
    client_id: parseInt(editForm.client_id)
  }
  
  if (entry.id) {
    await timesheetStore.updateEntry(timesheet.value.id, entry.id, entryData)
  }
  
  editingEntry.value = null
}

const deleteEntry = async (index: number) => {
  if (!timesheet.value) return
  
  const entry = timesheet.value.entries[index]
  if (entry.id && confirm('Supprimer cette entrée ?')) {
    await timesheetStore.deleteEntry(timesheet.value.id, entry.id)
  }
}

const copyPreviousWeek = async () => {
  if (!timesheet.value) return
  
  if (confirm('Copier les entrées de la semaine précédente ?')) {
    await timesheetStore.copyPreviousWeek(timesheet.value.id)
  }
}

const generateInvoice = async () => {
  if (!timesheet.value) return
  
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.value.id)
    if (invoice) {
      router.push(`/invoices/${invoice.id}`)
    }
  }
}

onMounted(async () => {
  const timesheetId = parseInt(route.params.id as string)
  await Promise.all([
    timesheetStore.fetchTimesheet(timesheetId),
    clientStore.fetchClients(),
    userStore.fetchUser(1) // Assuming current user ID is 1
  ])
})
</script>