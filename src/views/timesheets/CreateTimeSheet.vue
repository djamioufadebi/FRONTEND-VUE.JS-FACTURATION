<template>
    <div class="timesheets-page min-h-screen bg-gray-100 p-2 sm:p-3">
      <!-- Header -->
      <div class="page-header bg-white rounded-lg shadow p-2 sm:p-3 mb-2 sm:mb-4">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3">
          <div class="header-info">
            <h2 class="page-subtitle text-xs sm:text-sm font-medium text-gray-700">
              Semaine du {{ format(timesheetsStore.currentWeekStart, 'dd MMMM') }} au
              {{ format(timesheetsStore.currentWeekEnd, 'dd MMMM yyyy', { locale: fr }) }}
            </h2>
          </div>
          <div class="header-actions flex gap-1 sm:gap-2">
            <button
              @click="showCopyModal = true"
              :disabled="timesheetsStore.loading || clientsStore.loading"
              class="btn btn-secondary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium"
            >
              <i class="fas fa-copy"></i>
              <span v-if="timesheetsStore.loading || clientsStore.loading" class="animate-pulse">Chargement...</span>
              <span v-else>Copier semaine</span>
            </button>
            <button
              @click="saveWeek"
              :disabled="timesheetsStore.saving || !timesheetRows.length"
              class="btn btn-primary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium"
            >
              <i class="fas fa-save"></i>
              <span v-if="timesheetsStore.saving" class="animate-pulse">Sauvegarde...</span>
              <span v-else>Sauvegarder</span>
            </button>
          </div>
        </div>
        <!-- Week Navigation -->
        <div class="week-navigation flex flex-col sm:flex-row justify-between items-center mt-2 sm:mt-4 border-t border-gray-200 pt-1 sm:pt-2">
          <button
            @click="timesheetsStore.previousWeek(); fetchData()"
            :disabled="timesheetsStore.loading || clientsStore.loading"
            class="nav-btn flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-blue-600 disabled:opacity-50 w-full sm:w-auto mb-1 sm:mb-0"
          >
            <i class="fa fa-chevron-left"></i>
            Précédente
          </button>
          <div class="week-info text-center mb-1 sm:mb-0">
            <button
              @click="timesheetsStore.goToCurrentWeek(); fetchData()"
              :disabled="timesheetsStore.loading || clientsStore.loading"
              class="current-week-btn px-2 sm:px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 disabled:opacity-50"
            >
              Semaine actuelle
            </button>
            <div class="week-stats flex gap-1 sm:gap-2 text-xs mt-1 justify-center">
              <span>{{ timesheetsStore.weeklyTotal }}h total</span>
              <span>{{ Object.keys(timesheetsStore.weeklyTotalByClient).length }} clients</span>
            </div>
          </div>
          <button
            @click="timesheetsStore.nextWeek(); fetchData()"
            :disabled="timesheetsStore.loading || clientsStore.loading"
            class="nav-btn flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-blue-600 disabled:opacity-50 w-full sm:w-auto"
          >
            Suivante
            <i class="fa fa-chevron-right"></i>
          </button>
        </div>
      </div>
  
      <!-- Client Selection -->
      <div class="client-selection-card bg-white rounded-lg shadow p-2 sm:p-3 mb-2 sm:mb-4">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
          <h3 class="section-title text-xs sm:text-sm font-semibold text-gray-900">Clients actifs</h3>
          <div class="w-full sm:w-1/2">
            <input
              v-model="clientSearch"
              type="text"
              placeholder="Rechercher un client..."
              class="w-full px-2 sm:px-3 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all mb-2 sm:mb-0"
            />
          </div>
        </div>
        <div v-if="clientsStore.loading" class="text-center py-2 sm:py-3">Chargement des clients...</div>
        <div v-else-if="clientsStore.error" class="text-center py-2 sm:py-3 text-red-500">{{ clientsStore.error }}</div>
        <div v-else-if="!clientsStore.clients || clientsStore.clients.length === 0" class="text-center py-2 sm:py-3 text-gray-500">Aucun client disponible</div>
        <div v-else class="client-selection-container">
          <select
            v-model="selectedClientIds"
            multiple
            @change="handleClientSelectionFromDropdown"
            class="w-full px-2 sm:px-3 py-2 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all h-32 sm:h-40 overflow-y-auto"
          >
            <option v-for="client in filteredClients" :key="client.id" :value="client.id" :disabled="selectedClientIds.includes(client.id)">
              {{ client.name }} - {{ formatCurrency(client.hourly_rate || 0) }}/h ({{ client.weekly_working_hours || 0 }}h/semaine)
            </option>
          </select>
          <button
            @click="addSelectedClients"
            :disabled="timesheetsStore.loading || clientsStore.loading || !selectedClientIds.length"
            class="btn btn-primary mt-2 w-full sm:w-auto flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium"
          >
            <Plus class="w-3 sm:w-4 h-3 sm:h-4" />
            Ajouter clients sélectionnés
          </button>
        </div>
      </div>
  
      <!-- Timesheet Grid -->
      <div class="timesheet-grid-card bg-white rounded-lg shadow p-2 sm:p-3 mb-2 sm:mb-4">
        <div class="grid-header flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 sm:mb-4">
          <h3 class="section-title text-xs sm:text-sm font-semibold text-gray-900">Saisie des heures</h3>
          <button @click="addTimesheetRow" class="btn btn-outline flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium" :disabled="timesheetsStore.loading || clientsStore.loading || !clientsStore.clients?.length">
            <Plus class="w-3 sm:w-4 h-3 sm:h-4" />
            Ajouter ligne
          </button>
        </div>
        <div class="timesheet-grid overflow-x-auto">
          <div class="grid-header-row grid grid-cols-[1fr,repeat(7,minmax(60px,1fr))] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr))] gap-1 sm:gap-2 pb-1 sm:pb-2 border-b-2 border-gray-200">
            <div class="client-column-header text-xs font-medium text-gray-900 p-1 sm:p-2 bg-gray-50 rounded-tl-lg">Client</div>
            <div
              v-for="day in timesheetsStore.weekDays"
              :key="day.date"
              :class="['day-column-header text-center p-1 sm:p-2 bg-gray-50 rounded-t', day.isWeekend ? 'bg-gray-100' : '']"
            >
              <div class="day-name text-xs font-medium text-gray-900">{{ day.shortName }}</div>
              <div class="day-number text-xs text-gray-500">{{ day.dayNumber }}</div>
            </div>
            <div class="total-column-header text-xs font-medium text-gray-900 p-1 sm:p-2 bg-gray-50 rounded-tr-lg">Total</div>
          </div>
          <div
            v-for="(row, rowIndex) in timesheetRows"
            :key="rowIndex"
            class="timesheet-row grid grid-cols-[1fr,repeat(7,minmax(60px,1fr))] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr))] gap-1 sm:gap-2 py-1 sm:py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
          >
            <div class="client-column p-1 sm:p-2">
              <select
                v-model="row.client_id"
                @change="handleClientSelection(rowIndex)"
                class="client-select w-full px-1 sm:px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="">Sélectionner un client</option>
                <option v-for="client in clientsStore.clients" :key="client.id" :value="client.id">
                  {{ client.name }}
                </option>
              </select>
            </div>
            <div
              v-for="day in timesheetsStore.weekDays"
              :key="day.date"
              :class="['day-column p-0.5 sm:p-1', day.isWeekend ? 'bg-gray-50 rounded' : '']"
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
            <div class="total-column p-1 sm:p-2 text-center">
              <div class="row-total space-y-0.5 sm:space-y-1">
                <div class="total-hours text-xs sm:text-sm font-bold text-gray-900">{{ getRowTotal(rowIndex) }}h</div>
                <div class="total-amount text-xs text-green-600 font-medium">{{ formatCurrency(getRowAmount(rowIndex)) }}</div>
              </div>
            </div>
            <div class="row-actions flex justify-end items-center gap-0.5 sm:gap-1">
              <button @click="removeTimesheetRow(rowIndex)" class="remove-row-btn p-0.5 sm:p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-all" v-if="timesheetRows.length > 0" title="Supprimer la ligne">
                <Trash2 class="w-3 sm:w-4 h-3 sm:h-4" />
              </button>
            </div>
          </div>
          <div class="weekly-totals-row grid grid-cols-[1fr,repeat(7,minmax(60px,1fr))] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr))] gap-1 sm:gap-2 pt-1 sm:pt-2 border-t-2 border-gray-300 bg-gray-50 rounded-b-lg">
            <div class="client-column p-1 sm:p-2">
              <strong class="text-xs font-medium text-gray-900">Total semaine</strong>
            </div>
            <div
              v-for="day in timesheetsStore.weekDays"
              :key="day.date"
              :class="['day-column p-0.5 sm:p-1 text-center', day.isWeekend ? 'bg-gray-100 rounded' : '']"
            >
              <div class="daily-total text-xs sm:text-sm font-medium text-gray-900">{{ getDayTotal(day.date) }}h</div>
            </div>
            <div class="total-column p-1 sm:p-2 text-center">
              <div class="grand-total space-y-0.5 sm:space-y-1">
                <div class="total-hours text-xs sm:text-sm font-bold text-gray-900">{{ timesheetsStore.weeklyTotal }}h</div>
                <div class="total-amount text-xs text-green-600 font-medium">{{ formatCurrency(getWeeklyAmount()) }}</div>
              </div>
            </div>
          </div>
        </div>
        <!-- Duplication des boutons en bas -->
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
            :disabled="timesheetsStore.saving || !timesheetRows.length"
            class="btn btn-primary flex items-center gap-1 px-2 sm:px-3 py-1 text-xs font-medium w-full sm:w-auto"
          >
            <i class="fas fa-save"></i>
            <span v-if="timesheetsStore.saving" class="animate-pulse">Sauvegarde...</span>
            <span v-else>Sauvegarder</span>
          </button>
        </div>
      </div>
  
      <!-- Weekly Summary -->
      <div class="weekly-summary-card bg-white rounded-lg shadow p-2 sm:p-3">
        <h3 class="section-title text-xs sm:text-sm font-semibold text-gray-900 mb-2 sm:mb-3">Résumé de la semaine</h3>
        <div class="summary-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
          <!-- Aide-moi à rendre cliquable cette partie pour permettre de cliquer pour se rediriger vers la liste de détails de chaque sommaire de chaque client -->
          <div
            v-for="(summary, clientId) in timesheetsStore.weeklyTotalByClient"
            :key="clientId"
            class="client-summary p-1 sm:p-2 border border-gray-200 rounded-lg hover:shadow transition-shadow duration-200"
            @click="navigateToClientDetails(clientId)"
          >
            <div class="client-summary-header flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
              <Building2 class="w-4 sm:w-5 h-4 sm:h-5 text-blue-600" />
              <span class="client-name text-xs sm:text-sm font-medium text-gray-900">{{ summary.client_name || getClientName(clientId) || 'Client inconnu' }}</span>
            </div>
            <div class="client-summary-stats flex justify-between">
              <div class="stat text-center">
                <span class="stat-value text-xs sm:text-sm font-bold text-gray-900">{{ summary.hours }}h</span>
                <span class="stat-label text-xs text-gray-500">Heures</span>
              </div>
              <div class="stat text-center">
                <span class="stat-value text-xs sm:text-sm font-bold text-gray-900">{{ formatCurrency(summary.amount || 0) }}</span>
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
  import { format, subWeeks } from 'date-fns'
  import { fr } from 'date-fns/locale'
  import { Dialog } from '@headlessui/vue'
  import { DialogPanel } from '@headlessui/vue'
  import { DialogTitle } from '@headlessui/vue'
  import { TransitionChild } from '@headlessui/vue'
  import { TransitionRoot } from '@headlessui/vue'
  import { Trash2 } from 'lucide-vue-next'
  import { Plus } from 'lucide-vue-next'
  import { Building2 } from 'lucide-vue-next'
  import { useTimesheetStore } from '../../stores/timesheets'
  import { useClientStore } from '../../stores/clients'
  import TimesheetCell from './TimesheetCell0.vue'
  import type { TimesheetEntry, TimesheetInput } from '../../stores/timesheets'
  import { useToastStore } from '../../stores/toast'
  import { useRouter } from 'vue-router'
  
  const toastStore = useToastStore()
  const timesheetsStore = useTimesheetStore()
  const clientsStore = useClientStore()
  const showCopyModal = ref(false)
  const globalComment = ref('')
  const clientSearch = ref('')
  const selectedClientIds = ref<number[]>([])
  
  const router = useRouter()
  
  interface TimesheetRow {
    client_id: number | null
    entries: { [key: string]: TimesheetEntry }
  }
  
  const timesheetRows = ref<TimesheetRow[]>([])
  
  const filteredClients = computed(() => {
    if (!clientsStore.clients || !clientSearch.value) return clientsStore.clients || []
    return clientsStore.clients.filter(client =>
      client.name.toLowerCase().includes(clientSearch.value.toLowerCase())
    )
  })
  
  
  const navigateToClientDetails = (clientId: number) => {
    router.push({ name: 'TimesheetDetail', params: { id: clientId } });
  };
  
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
    if (timesheetRows.value.length > 0) {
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
  
  const deleteEntry = (entryId: number) => {
    timesheetRows.value.forEach(row => {
      Object.keys(row.entries).forEach(date => {
        if (row.entries[date]?.id === entryId) {
          delete row.entries[date]
        }
      })
    })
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
    router.push({ name: 'Timesheets' });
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
  }
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
  }
  
  const handleClientSelectionFromDropdown = () => {
    // Placeholder, la logique est gérée par addSelectedClients
  };
  
  const addSelectedClients = () => {
    selectedClientIds.value.forEach(clientId => {
      if (!timesheetRows.value.some(row => row.client_id === clientId)) {
        addTimesheetRowForClient(clientId);
      }
    });
    // Réinitialiser la sélection après ajout (optionnel)
    selectedClientIds.value = [];
  };
  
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
  
  .btn-outline {
    @apply border border-blue-500 text-blue-500 hover:bg-blue-50;
  }
  
  .btn-outline:disabled {
    @apply border-gray-300 text-gray-400 hover:bg-transparent;
  }
  </style>