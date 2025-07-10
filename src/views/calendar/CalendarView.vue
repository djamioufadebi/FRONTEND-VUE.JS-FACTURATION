<template>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Calendrier des feuilles de temps</h1>
          <p class="text-gray-600 dark:text-gray-400">Gérez vos heures par semaine et par client</p>
        </div>
        <div class="flex items-center space-x-3">
          <button @click="showQuickTimeModal = true" :disabled="timesheetStore.loading" class="btn-primary">
            <ClockIcon class="h-5 w-5 mr-2" /> Ajouter du temps
          </button>
        </div>
      </div>

      <!-- Week Navigation -->
      <div class="card">
        <div class="card-body">
          <div v-if="timesheetStore.loading" class="text-center py-4 text-gray-600 dark:text-gray-400">Chargement...</div>
          <div v-else class="flex items-center justify-between">
            <button @click="navigateWeek('prev')" :disabled="timesheetStore.loading" class="btn-secondary">
              <ChevronLeftIcon class="h-5 w-5 mr-2" /> Semaine précédente
            </button>
            <div class="text-center">
              <h2 class="text-xl font-semibold text-gray-900 dark:text-white">{{ formatWeekRange(selectedWeek) }}</h2>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                {{ totalHoursThisWeek }}h • {{ formatCurrency(totalAmountThisWeek) }} à facturer
              </p>
            </div>
            <button @click="navigateWeek('next')" :disabled="timesheetStore.loading" class="btn-secondary">
              Semaine suivante <ChevronRightIcon class="h-5 w-5 ml-2" />
            </button>
          </div>
          <div class="mt-4 flex items-center justify-center space-x-4">
            <button @click="goToCurrentWeek" :disabled="timesheetStore.loading" class="btn-secondary text-sm">Semaine actuelle</button>
            <input
              type="week"
              :value="getWeekInputValue(selectedWeek)"
              @change="onWeekChange"
              :disabled="timesheetStore.loading"
              class="form-input text-sm"
            />
          </div>
        </div>
      </div>

      <!-- Client Tabs -->
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white">Clients</h3>
            <div class="flex items-center space-x-2">
              <span class="text-sm text-gray-600 dark:text-gray-400">{{ activeClients.length }} client(s) actif(s)</span>
            </div>
          </div>
        </div>
        <div class="border-b border-gray-200 dark:border-gray-700">
          <nav class="flex space-x-8 px-6" aria-label="Tabs">
            <button
              v-for="client in activeClients"
              :key="client.id"
              @click="selectClient(client.id)"
              :class="[
                'py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap',
                selectedClientId === client.id
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              ]"
              :disabled="timesheetStore.loading"
            >
              <div class="flex items-center space-x-2">
                <div class="w-2 h-2 rounded-full" :class="getClientStatusColor(client.id)"></div>
                <span>{{ client.name }}</span>
                <span v-if="getClientWeeklyHours(client.id) > 0" class="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full text-xs">
                  {{ getClientWeeklyHours(client.id) }}h
                </span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      <!-- Weekly Calendar Grid -->
      <div v-if="selectedClientId" class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white">Feuille de temps - {{ selectedClient?.name }}</h3>
            <div class="flex items-center space-x-2">
              <button v-if="canCopyPreviousWeek" @click="copyPreviousWeek" :disabled="timesheetStore.loading" class="btn-secondary text-sm">
                <DocumentDuplicateIcon class="h-4 w-4 mr-1" /> Copier semaine précédente
              </button>
              <button v-if="currentTimesheet && currentTimesheet.total_billable_hours > 0" @click="generateInvoice" :disabled="timesheetStore.loading" class="btn-primary text-sm">
                <DocumentTextIcon class="h-4 w-4 mr-1" /> Générer facture
              </button>
            </div>
          </div>
        </div>
        <div class="card-body">
          <div v-if="timesheetStore.loading" class="text-center py-4 text-gray-600 dark:text-gray-400">Chargement...</div>
          <div v-else>
            <!-- Week Days Header -->
            <div class="grid grid-cols-8 gap-4 mb-4">
              <div class="font-medium text-gray-600 dark:text-gray-400 text-sm">Jour</div>
              <div v-for="day in weekDays" :key="day.date" class="text-center">
                <div class="font-medium text-gray-900 dark:text-white text-sm">{{ day.name }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(day.date) }}</div>
              </div>
            </div>

            <!-- Time Entries Grid -->
            <div class="space-y-2">
              <!-- Existing entries -->
              <div v-for="(entry, index) in currentTimesheet?.entries || []" :key="entry.id || index"
                   class="grid grid-cols-8 gap-4 items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div class="text-sm text-gray-600 dark:text-gray-400">{{ getDayName(entry.date) }}</div>
                <div v-for="day in weekDays" :key="day.date" class="text-center">
                  <div v-if="entry.date === day.date" class="space-y-1">
                    <input
                      v-if="editingEntry === entry.id"
                      v-model.number="editForm.hours"
                      type="number"
                      min="0"
                      step="0.25"
                      class="w-16 text-center form-input text-sm"
                      @blur="saveEntry"
                      @keyup.enter="saveEntry"
                      :disabled="timesheetStore.loading"
                    />
                    <div v-else @click="startEditEntry(entry)" class="cursor-pointer hover:bg-white dark:hover:bg-gray-600 rounded px-2 py-1">
                      <div class="font-medium text-gray-900 dark:text-white">{{ entry.hours }}h</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">{{ formatCurrency(entry.total) }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Add new entry row -->
              <div class="grid grid-cols-8 gap-4 items-center p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                <div class="text-sm text-gray-600 dark:text-gray-400">Nouveau</div>
                <div v-for="day in weekDays" :key="day.date" class="text-center">
                  <button @click="startNewEntry(day.date)" :disabled="timesheetStore.loading" class="w-full h-12 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                    <PlusIcon class="h-5 w-5 mx-auto text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Week Summary -->
            <div class="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div class="text-center">
                  <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ currentTimesheet?.total_hours || 0 }}h</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">Total heures</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-green-600 dark:text-green-400">{{ currentTimesheet?.total_billable_hours || 0 }}h</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">Heures facturables</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">{{ formatCurrency(currentTimesheet?.total_amount || 0) }}</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">Montant total</div>
                </div>
                <div class="text-center">
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium" :class="getStatusClass(currentTimesheet?.status || 'draft')">
                    {{ getStatusLabel(currentTimesheet?.status || 'draft') }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Time Entry Modal -->
      <div v-if="showQuickTimeModal" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showQuickTimeModal = false"></div>
          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">Ajouter du temps rapidement</h3>
                  <form @submit.prevent="addQuickTime" class="space-y-4">
                    <div>
                      <label class="form-label">Client *</label>
                      <select v-model="quickTimeForm.client_id" required class="form-input" :disabled="timesheetStore.loading">
                        <option value="">Sélectionner un client</option>
                        <option v-for="client in activeClients" :key="client.id" :value="client.id">
                          {{ client.name }}
                        </option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label">Date *</label>
                      <input v-model="quickTimeForm.date" type="date" required class="form-input" :disabled="timesheetStore.loading" />
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="form-label">Heure de début</label>
                        <input v-model="quickTimeForm.startTime" type="time" class="form-input" :disabled="timesheetStore.loading" />
                      </div>
                      <div>
                        <label class="form-label">Heure de fin</label>
                        <input v-model="quickTimeForm.endTime" type="time" class="form-input" :disabled="timesheetStore.loading" />
                      </div>
                    </div>
                    <div>
                      <label class="form-label">Heures *</label>
                      <input
                        v-model.number="quickTimeForm.hours"
                        type="number"
                        min="0"
                        step="0.25"
                        required
                        class="form-input"
                        placeholder="0.0"
                        @input="calculateHours"
                        :disabled="timesheetStore.loading"
                      />
                    </div>
                    <div>
                      <label class="form-label">Taux horaire *</label>
                      <div class="relative">
                        <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                        <input
                          v-model.number="quickTimeForm.hourly_rate"
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          class="pl-8 form-input"
                          placeholder="75.00"
                          @input="calculateTotal"
                          :disabled="timesheetStore.loading"
                        />
                      </div>
                    </div>
                    <div>
                      <label class="form-label">Description *</label>
                      <textarea
                        v-model="quickTimeForm.description"
                        required
                        rows="3"
                        class="form-input"
                        placeholder="Description du travail effectué..."
                        :disabled="timesheetStore.loading"
                      ></textarea>
                    </div>
                    <div>
                      <label class="form-label">Projet</label>
                      <input
                        v-model="quickTimeForm.project_name"
                        type="text"
                        class="form-input"
                        placeholder="Nom du projet (optionnel)"
                        :disabled="timesheetStore.loading"
                      />
                    </div>
                    <div class="flex items-center">
                      <input
                        v-model="quickTimeForm.is_billable"
                        type="checkbox"
                        class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        :disabled="timesheetStore.loading"
                      />
                      <label class="ml-2 text-sm text-gray-900 dark:text-white">Temps facturable</label>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <div class="text-sm text-gray-600 dark:text-gray-400">Total estimé:</div>
                      <div class="text-lg font-bold text-gray-900 dark:text-white">
                        {{ formatCurrency(quickTimeForm.total || 0) }}
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                @click.prevent="addQuickTime"
                :disabled="timesheetStore.loading || !quickTimeForm.client_id || quickTimeForm.hours <= 0 || quickTimeForm.hourly_rate <= 0"
                class="btn-primary mr-3"
              >
                <span v-if="timesheetStore.loading">Ajout...</span>
                <span v-else>Ajouter</span>
              </button>
              <button type="button" @click="showQuickTimeModal = false" :disabled="timesheetStore.loading" class="btn-secondary">Annuler</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted, reactive, watch } from 'vue'
  import { useTimesheetStore } from '../../stores/timesheets'
  import { useClientStore } from '../../stores/clients'
  import { useCalendarStore } from '../../stores/calendars'
  import type { TimesheetEntry } from '../../stores/timesheets'
  import type { Client } from '../../stores/clients'
  import {
    PlusIcon,
    ClockIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    DocumentDuplicateIcon,
    DocumentTextIcon,
  } from '@heroicons/vue/24/outline'
  import { useRouter } from 'vue-router'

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

  const quickTimeForm = reactive<{
    client_id: string
    date: string
    startTime?: string
    endTime?: string
    hours: number
    hourly_rate: number
    description: string
    project_name: string
    is_billable: boolean
    total?: number
  }>({
    client_id: '',
    date: new Date().toISOString().split('T')[0],
    startTime: undefined,
    endTime: undefined,
    hours: 0,
    hourly_rate: 75,
    description: '',
    project_name: '',
    is_billable: true,
  })

  const selectedWeek = computed(() => timesheetStore.selectedWeek || new Date().toISOString().split('T')[0])
  const currentTimesheet = computed(() => timesheetStore.currentTimesheet)
  const totalHoursThisWeek = computed(() => timesheetStore.totalHoursThisWeek)
  const totalAmountThisWeek = computed(() => timesheetStore.totalAmountThisWeek)

  const activeClients = computed(() =>
    clientStore.clients.filter((client: Client) => client.contract_start_date && new Date(client.contract_start_date) <= new Date())
  )
  const selectedClient = computed(() => activeClients.value.find(c => c.id === selectedClientId.value))

  const weekDays = computed(() => {
    const days = timesheetStore.getWeekDates(selectedWeek.value)
    return days.map(date => ({
      date,
      name: new Date(date).toLocaleDateString('fr-CA', { weekday: 'short' }),
    }))
  })

  const canCopyPreviousWeek = computed(() => {
    const current = currentTimesheet.value
    return current?.entries.length === 0 && current?.status === 'draft' && !timesheetStore.hasModifications(current)
  })

  const calculateHours = () => {
    if (quickTimeForm.startTime && quickTimeForm.endTime) {
      const start = new Date(`2000-01-01T${quickTimeForm.startTime}`)
      const end = new Date(`2000-01-01T${quickTimeForm.endTime}`)
      const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
      quickTimeForm.hours = Math.max(0, Math.round(duration * 4) / 4)
    }
  }

  const calculateTotal = () => {
    quickTimeForm.total = quickTimeForm.hours * quickTimeForm.hourly_rate
  }

  watch([() => quickTimeForm.startTime, () => quickTimeForm.endTime], calculateHours)
  watch([() => quickTimeForm.hours, () => quickTimeForm.hourly_rate], calculateTotal)

  const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })
  const formatWeekRange = (weekStart: string) => timesheetStore.formatWeekRange(weekStart)
  const getDayName = (date: string) => new Date(date).toLocaleDateString('fr-CA', { weekday: 'short' })
  const getWeekInputValue = (weekStart: string) => {
    const date = new Date(weekStart)
    const year = date.getFullYear()
    const week = getWeekNumber(date)
    return `${year}-W${week.toString().padStart(2, '0')}`
  }
  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  }
  const getClientStatusColor = (clientId: number) => {
    const hours = getClientWeeklyHours(clientId)
    return hours === 0 ? 'bg-gray-400' : hours < 20 ? 'bg-yellow-400' : hours < 40 ? 'bg-blue-400' : 'bg-green-400'
  }
  const getClientWeeklyHours = (clientId: number) => (currentTimesheet.value?.client_id === clientId ? currentTimesheet.value.total_hours : 0)
  const getStatusClass = (status: string) => ({
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    invoiced: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  }[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300')
  const getStatusLabel = (status: string) => ({
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée',
    rejected: 'Rejetée',
  }[status] || status)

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
    await loadTimesheetForWeek(clientId, selectedWeek.value)
  }

  const loadTimesheetForWeek = async (clientId: number, weekStart: string) => {
    try {
      let timesheet = await timesheetStore.fetchTimesheetForWeek(clientId, weekStart)
      if (!timesheet) {
        timesheet = await timesheetStore.createTimesheet({
          client_id: clientId,
          date: weekStart,
          hours: 0,
          description: '',
          entries: [],
        })
      }
      if (timesheet) await timesheetStore.fetchTimesheet(timesheet.id)
    } catch (error) {
      console.error('Erreur lors du chargement de la feuille de temps:', error)
    }
  }

  const startNewEntry = (date: string) => {
    if (!selectedClientId.value) return
    showQuickTimeModal.value = true
    Object.assign(quickTimeForm, {
      client_id: selectedClientId.value.toString(),
      date,
      startTime: undefined,
      endTime: undefined,
      hours: 0,
      hourly_rate: selectedClient?.value?.hourly_rate || 75,
      description: '',
      project_name: '',
      is_billable: true,
      total: 0,
    })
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
  }

  const addQuickTime = async () => {
    if (!quickTimeForm.client_id || !currentTimesheet.value || quickTimeForm.hours <= 0 || quickTimeForm.hourly_rate <= 0) return
    const entry: Omit<TimesheetEntry, 'id' | 'timesheet_id'> = {
      date: quickTimeForm.date,
      client_id: parseInt(quickTimeForm.client_id),
      description: quickTimeForm.description,
      hours: quickTimeForm.hours,
      hourly_rate: quickTimeForm.hourly_rate,
      total: quickTimeForm.total || quickTimeForm.hours * quickTimeForm.hourly_rate,
      is_billable: quickTimeForm.is_billable,
      project_name: quickTimeForm.project_name,
    }
    const result = await timesheetStore.addEntry(currentTimesheet.value.id, entry)
    if (result) {
      showQuickTimeModal.value = false
      Object.assign(quickTimeForm, {
        client_id: '',
        date: new Date().toISOString().split('T')[0],
        startTime: undefined,
        endTime: undefined,
        hours: 0,
        hourly_rate: 75,
        description: '',
        project_name: '',
        is_billable: true,
        total: 0,
      })
    }
  }

  const copyPreviousWeek = async () => {
    if (!currentTimesheet.value) return
    if (confirm('Copier les entrées de la semaine précédente ?')) {
      const prevWeekStart = new Date(currentTimesheet.value.date)
      prevWeekStart.setDate(prevWeekStart.getDate() - 7)
      const copied = await timesheetStore.copyPreviousWeek(currentTimesheet.value.id, prevWeekStart.toISOString().split('T')[0], currentTimesheet.value.date)
      if (copied) await calendarStore.fetchEvents()
    }
  }

  const generateInvoice = async () => {
    if (!currentTimesheet.value) return
    if (confirm('Générer une facture pour cette feuille de temps ?')) {
      const invoice = await timesheetStore.generateInvoiceFromTimesheet(currentTimesheet.value.id, currentTimesheet.value.client_id)
      if (invoice) {
        alert(`Facture générée avec succès (ID: ${invoice.id})`)
        await timesheetStore.fetchTimesheet(currentTimesheet.value.id)
        await calendarStore.fetchEvents()
        router.push(`/invoices/${invoice.id}`)
      }
    }
  }

  const refreshData = async () => {
    await Promise.all([calendarStore.fetchEvents(), clientStore.fetchClients(), timesheetStore.fetchTimesheets()])
  }

  const initializeTimesheetWeek = (clientId: number) => {
    const client = clientStore.clients.find(c => c.id === clientId)
    if (client?.contract_start_date) {
      const startDate = new Date(client.contract_start_date)
      timesheetStore.setSelectedWeek(startDate.toISOString().split('T')[0])
    } else {
      goToCurrentWeek()
    }
  }


  onMounted(async () => {
    await refreshData()
    if (activeClients.value.length > 0) {
      selectedClientId.value = activeClients.value[0].id
      initializeTimesheetWeek(activeClients.value[0].id)
      await loadTimesheetForWeek(activeClients.value[0].id, selectedWeek.value)
    }
  })

  watch(selectedWeek, async (newWeek) => {
    if (selectedClientId.value) await loadTimesheetForWeek(selectedClientId.value, newWeek)
  })

  </script>