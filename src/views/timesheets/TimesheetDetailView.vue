<!-- <template>

  <div v-if="timesheetStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="timesheet" class="space-y-6">
    <TimesheetHeaderDetail
      :timesheet="timesheet"
      :loading="timesheetStore.loading"
      @copy-previous-week="copyPreviousWeek"
      :format-week-range="formatWeekRange" 
      @generate-invoice="generateInvoice"
    />
    <TimesheetOverview :timesheet="timesheet" :format-currency="formatCurrency" :get-status-class="getStatusClass" :get-status-label="getStatusLabel" />
    <TimesheetEntriesTable
      :timesheet="timesheet"
      :clients="clientStore.clients"
      :current-user="userStore.currentUser"
      :editing-entry="editingEntry"
      :show-new-entry-form="showNewEntryForm"
      :edit-form="editForm"
      :new-entry="newEntry"
      :format-currency="formatCurrency"
      :format-date="formatDate"
      :get-client-name="getClientName"
      @add-new-entry="addNewEntry"
      @cancel-new-entry="cancelNewEntry"
      @update-new-entry-rate="updateNewEntryRate"
      @update-new-entry-total="updateNewEntryTotal"
      @save-new-entry="saveNewEntry"
      @edit-entry="editEntry"
      @cancel-edit="cancelEdit"
      @update-hourly-rate="updateHourlyRate"
      @update-total="updateTotal"
      @save-entry="saveEntry"
      @delete-entry="deleteEntry"
    />
    <TimesheetDetailsPanel :timesheet="timesheet" :clients="clientStore.clients" :user="userStore.currentUser" />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">{{ timesheetStore.error || 'Feuille de temps introuvable' }}</p>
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
import TimesheetHeaderDetail from '../../components/timesheets/TimesheetHeaderDetail.vue'
import TimesheetOverview from '../../components/timesheets/TimesheetOverview.vue'
import TimesheetEntriesTable from '../../components/timesheets/TimesheetEntriesTable.vue'
import TimesheetDetailsPanel from '../../components/timesheets/TimesheetDetailsPanel.vue'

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
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    invoiced: 'bg-purple-100 text-purple-800',
    pending: 'bg-yellow-100 text-yellow-800' // Ajout pour 'pending'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée',
    pending: 'En attente' // Ajout pour 'pending'
  }
  return labels[status as keyof typeof labels] || status
}

const getClientName = (clientId: number) => {
  const client = clientStore.clients.find(c => c.id === clientId)
  return client?.name || 'Client inconnu'
}

const addNewEntry = () => {
  showNewEntryForm.value = true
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
  const entryData = { ...newEntry, client_id: parseInt(newEntry.client_id) }
  const saved = await timesheetStore.addEntry(timesheet.value.id, entryData)
  if (saved) cancelNewEntry()
}

  const formatWeekRange = (weekStart: string) => {
    const start = new Date(weekStart)
    const end = new Date(weekStart)
    end.setDate(end.getDate() + 6) // Fin de semaine (7 jours)
    return `${start.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })}`
  }
const editEntry = (index: number) => {
  if (!timesheet.value || !timesheet.value.entries[index]) return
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
  const entryData = { ...editForm, client_id: parseInt(editForm.client_id) }
  if (entry.id) await timesheetStore.updateEntry(timesheet.value.id, entry.id, entryData)
  editingEntry.value = null
}

const deleteEntry = async (index: number) => {
  if (!timesheet.value || !timesheet.value.entries[index]) return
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
    if (invoice) router.push(`/invoices/${invoice.id}`)
  }
}

onMounted(async () => {
  const timesheetId = parseInt(route.params.id as string, 10)
  if (isNaN(timesheetId)) {
    console.error('ID invalide:', route.params.id)
    return
  }
  await Promise.all([
    timesheetStore.fetchTimesheet(timesheetId),
    clientStore.fetchClients(),
    userStore.fetchUser(1) 
  ])
  console.log('Après fetch, timesheet:', timesheetStore.currentTimesheet)
   console.log('Props dans TimesheetHeaderDetail:', $props)
})

</script> -->
<template>
  <div v-if="timesheetStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="timesheet && timesheet.id && clientStore.clients.length > 0 && userStore.currentUser" class="space-y-6">
    <TimesheetHeaderDetail
      :timesheet="timesheet"
      :loading="timesheetStore.loading"
      :format-week-range="formatWeekRange"
      @copy-previous-week="copyPreviousWeek"
      @generate-invoice="generateInvoice"
    />
    <TimesheetOverview :timesheet="timesheet" :format-currency="formatCurrency" :get-status-class="getStatusClass" :get-status-label="getStatusLabel" />
    <TimesheetEntriesTable
      :timesheet="timesheet"
      :clients="clientStore.clients"
      :current-user="userStore.currentUser"
      :editing-entry="editingEntry"
      :show-new-entry-form="showNewEntryForm"
      :edit-form="editForm"
      :new-entry="newEntry"
      :format-currency="formatCurrency"
      :format-date="formatDate"
      :get-client-name="getClientName"
      @add-new-entry="addNewEntry"
      @cancel-new-entry="cancelNewEntry"
      @update-new-entry-rate="updateNewEntryRate"
      @update-new-entry-total="updateNewEntryTotal"
      @save-new-entry="saveNewEntry"
      @edit-entry="editEntry"
      @cancel-edit="cancelEdit"
      @update-hourly-rate="updateHourlyRate"
      @update-total="updateTotal"
      @save-entry="saveEntry"
      @delete-entry="deleteEntry"
    />
    <TimesheetDetailsPanel :timesheet="timesheet" :clients="clientStore.clients" :user="userStore.currentUser" :format-date="formatDate" :get-client-name="getClientName" />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">{{ timesheetStore.error || 'Feuille de temps introuvable' }}</p>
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
import TimesheetHeaderDetail from '../../components/timesheets/TimesheetHeaderDetail.vue'
import TimesheetOverview from '../../components/timesheets/TimesheetOverview.vue'
import TimesheetEntriesTable from '../../components/timesheets/TimesheetEntriesTable.vue'
import TimesheetDetailsPanel from '../../components/timesheets/TimesheetDetailsPanel.vue'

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
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
}

const formatWeekRange = (weekStart: string) => {
  const start = new Date(weekStart)
  const end = new Date(weekStart)
  end.setDate(end.getDate() + 6) // Fin de semaine (7 jours)
  return `${start.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })}`
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    invoiced: 'bg-purple-100 text-purple-800',
    pending: 'bg-yellow-100 text-yellow-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée',
    pending: 'En attente'
  }
  return labels[status as keyof typeof labels] || status
}

const getClientName = (clientId: number) => {
  const client = clientStore.clients.find(c => c.id === clientId)
  return client?.name || 'Client inconnu'
}

const addNewEntry = () => {
  showNewEntryForm.value = true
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
  const entryData = { ...newEntry, client_id: parseInt(newEntry.client_id) }
  const saved = await timesheetStore.addEntry(timesheet.value.id, entryData)
  if (saved) cancelNewEntry()
}

const editEntry = (index: number) => {
  if (!timesheet.value || !timesheet.value.entries[index]) return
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
  const entryData = { ...editForm, client_id: parseInt(editForm.client_id) }
  if (entry.id) await timesheetStore.updateEntry(timesheet.value.id, entry.id, entryData)
  editingEntry.value = null
}

const deleteEntry = async (index: number) => {
  if (!timesheet.value || !timesheet.value.entries[index]) return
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
    if (invoice) router.push(`/invoices/${invoice.id}`)
  }
}

onMounted(async () => {
  const timesheetId = parseInt(route.params.id as string, 10)
  if (isNaN(timesheetId)) {
    console.error('ID invalide:', route.params.id)
    return
  }
  try {
    await Promise.all([
      timesheetStore.fetchTimesheet(timesheetId),
      clientStore.fetchClients(),
      // userStore.fetchUser(1).catch(err => console.error('Erreur fetchUser:', err)) // Désactivé temporairement
    ])
    if (!userStore.currentUser) {
      userStore.$patch({ currentUser: { hourly_rate: 50 } }) // Valeur par défaut
    }
    console.log('Après fetch, timesheet:', timesheetStore.currentTimesheet)
    console.log('Clients:', clientStore.clients)
    console.log('User:', userStore.currentUser)
  } catch (err) {
    console.error('Erreur lors du chargement des données:', err)
  }
})
</script>
