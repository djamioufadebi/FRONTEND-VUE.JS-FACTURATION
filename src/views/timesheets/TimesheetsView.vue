<template>
  <div class="space-y-3">
    <TimesheetStats
      :total-hours="totalHoursClient"
      :total-billable-hours="totalBillableHoursClient"
      :total-non-invoiced-amount="totalNonInvoicedAmountClient"
      :efficiency-rate="efficiencyRate"
      :format-currency="formatCurrency"
      :selected-client-id="selectedClientId"
    />

    <div class="card w-full">
      <div class="card-header flex justify-between items-center p-2 sm:p-6">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">
          Feuilles de temps
        </h3>

        <div v-if="showMonthlyInvoiceButton && selectedClientId">
          <button
            @click="openInvoiceModal"
            class="btn-primary bg-blue-600 hover:bg-blue-700"
          >
            Facturer le mois
          </button>
        </div>
      </div>

      <div class="p-1 sm:p-6">
        <!-- Barre navigation semaine -->
        <div
          class="navigation-bar flex flex-col sm:flex-row justify-between items-center mb-2 sm:mb-4"
        >
          <button
            @click="goPrevWeek"
            :disabled="loading"
            class="nav-btn flex items-center gap-3 px-4 py-2 border border-gray-300 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto mb-2 sm:mb-0 dark:border-gray-700 dark:bg-blue-700 dark:hover:bg-blue-800"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Précédente
          </button>

          <div
            class="week-info text-center font-bold mb-2 sm:mb-0 w-full sm:w-auto px-2 dark:text-white dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700"
          >
            {{ formatWeekRange(timesheetStore.currentWeekStart, timesheetStore.currentWeekEnd) }}
          </div>

          <div class="flex justify-end">
            <button
              @click="goCurrentWeek"
              :disabled="loading"
              class="current-week-btn px-2 me-3 sm:px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50 w-full sm:w-auto mb-2 sm:mb-0 dark:bg-blue-700 dark:hover:bg-blue-800"
            >
              Semaine actuelle
            </button>

            <button
              @click="goNextWeek"
              :disabled="loading"
              class="nav-btn flex items-center gap-3 px-4 py-2 border border-gray-300 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto dark:border-gray-700 dark:bg-blue-700 dark:hover:bg-blue-800"
            >
              Suivante
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>

        <!-- Sélecteur client -->
        <div class="client-selection-container mb-4">
          <label
            for="clientSelect"
            class="block text-md font-bold text-black underline"
            >Client</label
          >
          <select
            id="clientSelect"
            ref="clientSelect"
            class="w-full sm:w-[300px] px-2 sm:px-3 py-2 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all dark:bg-gray-600 dark:border-gray-700 dark:text-white"
          >
            <option value="#">Sélectionner un client</option>
            <option
              v-for="client in filteredClients"
              :key="client.id"
              :value="client.id"
              :selected="client.id === selectedClientId"
            >
              {{ client.name }} -
              {{ formatCurrency(Number(client.hourly_rate) || 0) }}/h
              ({{ client.weekly_working_hours || 0 }}h/semaine)
            </option>
          </select>
        </div>

        <!-- Contenu -->
        <div v-if="loading" class="card-body p-0">
          <div
            class="flex items-center justify-center py-4 sm:py-6"
            role="status"
          >
            <div
              class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
            ></div>
            <span class="ml-2 text-gray-600 dark:text-gray-300"
              >Chargement...</span
            >
          </div>
        </div>

        <div
          v-else-if="!selectedClientId || !selectedTimesheets.length"
          class="card-body p-0 text-center"
        >
          <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900 dark:text-white">
            {{
              !selectedClientId
                ? 'Choisissez un client ou créer feuille de temps'
                : 'Aucune feuille de temps'
            }}
          </p>

          <!-- cache le bouton si auto_timesheet = true -->
          <button
            v-if="selectedClient && !selectedClient.auto_timesheet"
            @click="navigateToCreate"
            class="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            aria-label="Créer une feuille de temps"
          >
            Créer feuille de temps
          </button>
        </div>

        <div v-else class="overflow-x-auto">
          <div class="timesheet-grid">
            <!-- Header -->
            <div
              class="grid-header-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr),minmax(120px,1fr)] gap-0 pb-1 sm:pb-2 border-b-2 border-gray-200 dark:bg-gray-600 dark:text-white dark:border-gray-700"
            >
              <div
                class="client-column-header text-xs sm:text-sm font-medium text-gray-900 p-1 sm:p-2 bg-gray-50 rounded-tl-lg border-r border-gray-300 dark:border-gray-500 dark:bg-gray-700 dark:text-white"
              >
                Client
              </div>

              <div
                v-for="day in timesheetStore.weekDays"
                :key="day.date"
                class="day-column-header text-center p-1 sm:p-2 bg-gray-50 border-r border-gray-300 dark:border-gray-500 dark:bg-gray-700"
                :class="{ 'bg-gray-100 dark:bg-gray-600': day.isWeekend }"
              >
                <div
                  class="day-name text-xs sm:text-sm font-medium text-gray-900 dark:text-white"
                >
                  {{ day.shortName }}
                </div>
                <div
                  class="day-number text-xs sm:text-sm text-gray-500 dark:text-gray-400"
                >
                  {{ day.dayNumber }}
                </div>
              </div>

              <div
                class="total-column-header text-center p-1 sm:p-2 bg-gray-50 rounded-tr-lg dark:bg-gray-700 dark:text-white"
              >
                Total
              </div>

              <div
                class="actions-column-header text-center p-1 sm:p-2 bg-gray-50 dark:bg-gray-700 dark:text-white"
              >
                Actions
              </div>
            </div>

            <!-- Lignes timesheet -->
            <transition-group
              enter-active-class="transition ease-out duration-200"
              enter-from-class="transform opacity-0 scale-95"
              enter-to-class="transform opacity-100 scale-100"
              leave-active-class="transition ease-in duration-150"
              leave-from-class="transform opacity-100 scale-100"
              leave-to-class="transform opacity-0 scale-95"
            >
              <div
                v-for="timesheet in selectedTimesheets"
                :key="timesheet.id"
                class="timesheet-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr),minmax(120px,1fr)] gap-0 py-1 sm:py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-700"
              >
                <!-- Col client -->
                <div
                  class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500"
                >
                  <span
                    class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white"
                  >
                    {{ timesheet.client.name || 'Inconnu' }}
                  </span>
                </div>

                <!-- Colonnes jours -->
                <div
                  v-for="day in timesheetStore.weekDays"
                  :key="day.date"
                  class="day-column p-0.5 sm:p-1 border-r border-gray-200 dark:border-gray-500"
                  :class="{ 'bg-gray-50 dark:bg-gray-700': day.isWeekend }"
                >
                  <TimesheetCellList
                    :date="day.date"
                    :client-id="timesheet.client_id"
                    :entry="getEntryForDay(timesheet, day.date)"
                    :timesheet-id="timesheet.id"
                    :hourly-rate="Number(timesheet.client.hourly_rate) || 0"
                    :is-invoiced="timesheet.invoiced || timesheet.status === 'invoiced'"
                    @entry-updated="handleEntryUpdate"
                  />
                </div>

                <!-- Total par timesheet -->
                <div
                  class="total-column p-1 sm:p-2 text-center border-r border-gray-200 dark:border-gray-500 dark:bg-gray-600 dark:text-white"
                >
                  <div class="row-total space-y-0.5 sm:space-y-1">
                    <div
                      class="total-hours text-xs sm:text-sm font-bold text-gray-900 dark:text-white"
                    >
                      {{ recalculateTotalHours(timesheet) }}h
                    </div>
                    <div
                      class="total-amount text-xs sm:text-sm text-green-600 font-medium dark:text-green-400"
                    >
                      {{
                        formatCurrency(
                          timesheet.is_billable
                            ? Number(timesheet.total_amount) || 0
                            : 0
                        )
                      }}
                    </div>
                  </div>
                </div>

                <!-- Actions -->
                <DropdownButton
                  button-text="Actions"
                  :items="[
                    {
                      label: 'Voir',
                      type: 'router-link',
                      to: `/timesheets/${timesheet.id}/show`,
                    },
                    {
                      label: 'Supprimer',
                      action: () => deleteTimesheet(timesheet),
                      colorClass: 'text-red-600',
                    },
                    ...(
                      timesheet.status !== 'invoiced' &&
                      timesheet.is_billable &&
                      !timesheet.invoiced &&
                      showMonthlyInvoiceButton &&
                      selectedClientId
                        ? [
                            {
                              label: 'Facturer le mois',
                              action: () => generateInvoice(timesheet),
                              colorClass: 'text-green-600',
                            },
                          ]
                        : []
                    ),
                  ]"
                  class="w-28"
                />
              </div>
            </transition-group>

            <!-- Totaux hebdo -->
            <div
              class="weekly-totals-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr),minmax(120px,1fr)] gap-0 pt-1 sm:pt-2 border-t-2 border-gray-300 bg-gray-50 rounded-b-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <div
                class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500"
              >
                <strong
                  class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white"
                >
                  Total semaine
                </strong>
              </div>

              <div
                v-for="day in timesheetStore.weekDays"
                :key="day.date"
                class="day-column p-0.5 sm:p-1 text-center border-r border-gray-200 dark:border-gray-500"
                :class="{ 'bg-gray-100 dark:bg-gray-600': day.isWeekend }"
              >
                <div
                  class="daily-total text-xs sm:text-sm font-medium text-gray-900 dark:text-white"
                >
                  {{ getDayTotal(day.date) }}h
                </div>
              </div>

              <div
                class="total-column p-1 sm:p-2 text-center dark:bg-gray-700 dark:text-white"
              >
                <div
                  class="weekly-total text-xs sm:text-sm font-bold text-gray-900 dark:text-white"
                >
                  {{ weeklyTotalHours }}h
                </div>
              </div>

              <div
                class="actions-column p-1 sm:p-2 text-center dark:bg-gray-700 dark:text-white"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal facturation auto -->
      <AutomaticInvoiceModal
        v-if="invoiceStore.showAutomaticModal"
        @close="invoiceStore.showAutomaticModal = false"
        @save="handleNormalInvoice"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  watch,
  nextTick,
  onUnmounted,
} from 'vue'
import { ClockIcon } from '@heroicons/vue/24/outline'
import DropdownButton from '../../components/ui/DropdownButton.vue'
import TimesheetStats from '../../components/timesheets/TimesheetStats.vue'
import AutomaticInvoiceModal from '../../components/invoices/AutomaticInvoiceModal.vue'
import TimesheetCellList from '../../components/timesheets/TimesheetCellList.vue'

import { useRouter } from 'vue-router'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import { useInvoiceStore } from '../../stores/invoices'
import { useToastStore } from '../../stores/toast'

import type { TimesheetEntry, Timesheet } from '../../stores/timesheets'
import {
  format,
  isWithinInterval,
  isLastDayOfMonth,
} from 'date-fns'

/** -------------------------------------------------
 * State / stores
 * ------------------------------------------------- */
const router = useRouter()
const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()
const invoiceStore = useInvoiceStore()
const toastStore = useToastStore()

const selectedClientId = ref<number | null>(null)
const clientSelect = ref<HTMLSelectElement | null>(null)

const loading = computed(
  () => timesheetStore.loading || clientStore.loading
)

/** Pour éviter le spam de fetch() lors des watch / nextTick / select2 */
const lastFetchKey = ref<string>('')

const buildFetchKey = () => {
  return [
    selectedClientId.value ?? 'none',
    format(timesheetStore.currentWeekStart, 'yyyy-MM-dd'),
    format(timesheetStore.currentWeekEnd, 'yyyy-MM-dd'),
  ].join('|')
}

/** -------------------------------------------------
 * Utils d'affichage / format
 * ------------------------------------------------- */
const efficiencyRate = computed(() => {
  const total = timesheetStore.totalHoursThisWeek
  const billable = timesheetStore.totalBillableHoursThisWeek
  return total > 0 ? Math.round((billable / total) * 100) : 0
})

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(amount)
}

const formatWeekRange = (start: Date, end: Date) => {
  return `${format(start, 'd MMM')} - ${format(end, 'd MMM yyyy')}`
}

/** -------------------------------------------------
 * Clients filtrés
 * ------------------------------------------------- */
const filteredClients = computed(() => {
  return clientStore.clients?.filter(c => c.spontaneous === false) || []
})

/** -------------------------------------------------
 * Mapping des timesheets pour l'affichage
 * ------------------------------------------------- */
interface MappedTimesheet {
  id: number
  date: string
  total_hours: number
  total_amount: number
  is_billable: boolean
  invoiced: boolean
  status:
    | 'draft'
    | 'pending'
    | 'submitted'
    | 'approved'
    | 'rejected'
    | 'invoiced'
  client_id: number
  client: {
    id: number
    name: string
    hourly_rate: number
  }
  entries: TimesheetEntry[]
}

const mappedTimesheets = computed((): MappedTimesheet[] => {
  return timesheetStore.timesheets.map((timesheet: Timesheet) => {
    const client = timesheet.client || {
      id: timesheet.client_id,
      name: 'Inconnu',
      hourly_rate: '0',
    } as any
    return {
      id: timesheet.id,
      date: timesheet.date,
      total_hours: Number(timesheet.total_hours) || 0,
      total_amount: Number(timesheet.total_amount) || 0,
      is_billable: timesheet.is_billable,
      invoiced: timesheet.invoiced || false,
      status: timesheet.status,
      client_id: timesheet.client_id,
      client: {
        id: client.id,
        name: client.name || 'Client inconnu',
        hourly_rate: Number(client.hourly_rate) || 0,
      },
      entries: timesheet.entries || [],
    }
  })
})

/** Liste des feuilles pour le client sélectionné sur la semaine affichée */
const selectedTimesheets = computed((): MappedTimesheet[] => {
  if (!selectedClientId.value) return []
  return mappedTimesheets.value.filter(
    (ts: MappedTimesheet) =>
      ts.client_id === selectedClientId.value &&
      (isWithinInterval(new Date(ts.date), {
        start: timesheetStore.currentWeekStart,
        end: timesheetStore.currentWeekEnd,
      }) ||
        ts.entries.some(entry =>
          isWithinInterval(new Date(entry.date), {
            start: timesheetStore.currentWeekStart,
            end: timesheetStore.currentWeekEnd,
          })
        ))
  )
})

/** -------------------------------------------------
 * Stats du client sélectionné sur la semaine affichée
 * ------------------------------------------------- */
const totalHoursClient = computed(() => {
  if (!selectedClientId.value) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === selectedClientId.value)
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(entry =>
        isWithinInterval(new Date(entry.date), {
          start: timesheetStore.currentWeekStart,
          end: timesheetStore.currentWeekEnd,
        })
      )
      return (
        sum +
        entries.reduce(
          (entrySum, entry) => entrySum + (Number(entry.hours) || 0),
          0
        )
      )
    }, 0)
})

const totalBillableHoursClient = computed(() => {
  if (!selectedClientId.value) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === selectedClientId.value && ts.is_billable)
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(
        entry =>
          isWithinInterval(new Date(entry.date), {
            start: timesheetStore.currentWeekStart,
            end: timesheetStore.currentWeekEnd,
          }) && entry.is_billable
      )
      return (
        sum +
        entries.reduce(
          (entrySum, entry) => entrySum + (Number(entry.hours) || 0),
          0
        )
      )
    }, 0)
})

const totalNonInvoicedAmountClient = computed(() => {
  if (!selectedClientId.value) return 0
  return timesheetStore.timesheets
    .filter(ts => ts.client_id === selectedClientId.value && ts.is_billable)
    .reduce((sum, ts) => {
      const entries = (ts.entries || []).filter(
        entry =>
          isWithinInterval(new Date(entry.date), {
            start: timesheetStore.currentWeekStart,
            end: timesheetStore.currentWeekEnd,
          }) &&
          entry.is_billable &&
          entry.status !== 'invoiced'
      )
      return (
        sum +
        entries.reduce((entrySum, entry) => {
          const hours = Number(entry.hours) || 0
          const rate =
            Number(entry.hourly_rate) ||
            Number(ts.client.hourly_rate) ||
            0
          return entrySum + hours * rate
        }, 0)
      )
    }, 0)
})

/** -------------------------------------------------
 * Helpers pour affichage des cellules
 * ------------------------------------------------- */
const getEntryForDay = (
  timesheet: MappedTimesheet,
  date: string
): TimesheetEntry | null => {
  const entries =
    timesheet.entries?.filter(entry => entry.date === date) || []
  if (entries.length === 0) return null

  if (entries.length > 1) {
    return {
      id: entries[0].id,
      timesheet_id: timesheet.id,
      client_id: timesheet.client_id,
      date,
      hours: entries.reduce(
        (sum, entry) => sum + (Number(entry.hours) || 0),
        0
      ),
      hourly_rate: Number(timesheet.client.hourly_rate) || 0,
      total: entries.reduce(
        (sum, entry) => sum + (Number(entry.total) || 0),
        0
      ),
      is_billable: entries.every(e => e.is_billable),
      status: entries[0].status || 'draft',
      start_time: entries[0].start_time || '09:00',
      end_time: entries[0].end_time || '17:00',
    }
  }

  return entries[0]
}

const getDayTotal = (date: string): number => {
  return selectedTimesheets.value.reduce((sum, timesheet) => {
    const entry = getEntryForDay(timesheet, date)
    return sum + (Number(entry?.hours) || 0)
  }, 0)
}

const recalculateTotalHours = (timesheet: MappedTimesheet): number => {
  if (!timesheet?.entries) return 0
  return timesheet.entries
    .filter(entry =>
      isWithinInterval(new Date(entry.date), {
        start: timesheetStore.currentWeekStart,
        end: timesheetStore.currentWeekEnd,
      })
    )
    .reduce(
      (sum: number, entry: TimesheetEntry) =>
        sum + (Number(entry.hours) || 0),
      0
    )
}

const selectedClient = computed(() => {
  return clientStore.clients.find(
    client => client.id === selectedClientId.value
  )
})

const weeklyTotalHours = computed(() => {
  return selectedTimesheets.value.reduce(
    (sum, timesheet) => sum + recalculateTotalHours(timesheet),
    0
  )
})

/** -------------------------------------------------
 * Navigation / actions user
 * ------------------------------------------------- */
const navigateToCreate = () => {
  const query = selectedClientId.value
    ? { clientId: selectedClientId.value.toString() }
    : {}
  router.push({ name: 'createTimesheet', query })
}

const fetchDataIfNeeded = async () => {
  const key = buildFetchKey()
  if (key === lastFetchKey.value) {
    return
  }
  lastFetchKey.value = key

  try {
    await timesheetStore.fetchTimesheets({
      client_id: selectedClientId.value ?? undefined,
      date_from: format(timesheetStore.currentWeekStart, 'yyyy-MM-dd'),
      date_to: format(timesheetStore.currentWeekEnd, 'yyyy-MM-dd'),
    })
  } catch (error) {
    console.error('Erreur lors du rechargement des données:', error)
    toastStore.showToast(
      'Erreur lors du chargement des données',
      'error'
    )
  }
}

const handleEntryUpdate = (entry: TimesheetEntry) => {
  const timesheet = timesheetStore.timesheets.find(
    t => t.id === entry.timesheet_id
  )
  if (timesheet) {
    timesheetStore.recalculateTimesheet(timesheet)
  }
}

const deleteTimesheet = async (timesheet: { id: number }) => {
  if (!timesheet?.id) {
    timesheetStore.error = 'Aucune feuille de temps sélectionnée'
    toastStore.showToast(timesheetStore.error, 'error')
    return
  }
  if (
    confirm(
      'Voulez-vous vraiment supprimer cette feuille de temps ?'
    )
  ) {
    const success = await timesheetStore.deleteTimesheet(
      timesheet.id
    )
    if (success) {
      toastStore.showToast(
        'Feuille de temps supprimée avec succès !',
        'success'
      )
      selectedClientId.value = null
      await fetchDataIfNeeded()
    } else {
      toastStore.showToast(
        timesheetStore.error ||
          'Erreur lors de la suppression',
        'error'
      )
    }
  }
}

const generateInvoice = async (timesheet: {
  id: number
  invoiced: boolean
}) => {
  if (!timesheet?.id) {
    timesheetStore.error = 'Aucune feuille de temps sélectionnée'
    toastStore.showToast(timesheetStore.error, 'error')
    return
  }
  if (timesheet.invoiced) {
    toastStore.showToast(
      'Une facture a déjà été générée pour cette feuille de temps.',
      'error'
    )
    return
  }

  if (
    confirm(
      'Générer une facture pour cette feuille de temps ?'
    )
  ) {
    try {
      const invoice =
        await timesheetStore.generateTimesheetInvoice(
          timesheet.id,
          false
        )

      if (invoice && (invoice.id || invoice.invoice?.id)) {
        toastStore.showToast(
          'Facture générée avec succès !',
          'success'
        )
        await fetchDataIfNeeded()

        if (
          confirm('Télécharger le PDF de la facture ?')
        ) {
          await timesheetStore.generateTimesheetInvoice(
            timesheet.id,
            true
          )
        }
      } else {
        toastStore.showToast(
          'Facture générée avec succès !',
          'success'
        )
      }
    } catch (error: any) {
      if (
        error.response?.status === 422 &&
        error.response?.data?.errors
      ) {
        const errorMessage =
          error.response.data.errors.timesheet?.[0] ||
          'Erreur de validation'
        toastStore.showToast(
          timesheetStore.error || errorMessage,
          'error'
        )
        timesheetStore.error = errorMessage
      } else {
        toastStore.showToast(
          timesheetStore.error ||
            'Une erreur est survenue lors de la génération de la facture',
          'error'
        )
        timesheetStore.error =
          'Une erreur inattendue est survenue'
        console.error(
          'Erreur generateInvoice:',
          error
        )
      }
    }
  }
}

/** -------------------------------------------------
 * Sélection client (Select2 + store)
 * ------------------------------------------------- */
const isSelect2Initialized = ref(false)

const initializeSelect2 = async () => {
  if (
    clientSelect.value &&
    typeof $.fn.select2 === 'function' &&
    !isSelect2Initialized.value
  ) {
    try {
      await nextTick()

      $(clientSelect.value)
        .select2({
          placeholder: 'Rechercher un client',
          allowClear: true,
          width: '50%',
          dropdownParent: $(clientSelect.value).closest(
            '.client-selection-container'
          ),
          theme: 'default',
        })
        .on('select2:select', async (e: Event) => {
          const target = e.target as HTMLSelectElement
          const selectedValue = $(target).val()
          const clientId = selectedValue
            ? parseInt(selectedValue as string)
            : NaN
          await handleClientSelection(clientId)
        })
        .on('select2:unselect', async () => {
          await handleClientSelection(NaN)
        })

      // sync affichage initial
      $(clientSelect.value)
        .val(selectedClientId.value?.toString() || '')
        .trigger('change')

      isSelect2Initialized.value = true
    } catch (e) {
      toastStore.showToast(
        "Erreur lors de l'initialisation du sélecteur de clients",
        'error'
      )
    }
  }
}

const destroySelect2 = () => {
  if (
    clientSelect.value &&
    typeof $.fn.select2 === 'function' &&
    isSelect2Initialized.value
  ) {
    try {
      $(clientSelect.value).select2('destroy').off()
      isSelect2Initialized.value = false
    } catch (e) {
      console.warn(
        'Erreur lors de la destruction de Select2 (ignorée si non initialisé):',
        e
      )
    }
  }
}

const handleClientSelection = async (clientId: number) => {
  if (!isNaN(clientId)) {
    selectedClientId.value = clientId
  } else {
    selectedClientId.value = null
  }

  // garder le select2 sync même si on change programmatique
  if (
    clientSelect.value &&
    typeof $.fn.select2 === 'function' &&
    isSelect2Initialized.value
  ) {
    $(clientSelect.value)
      .val(
        selectedClientId.value
          ? selectedClientId.value.toString()
          : ''
      )
      .trigger('change.select2')
  }

  await fetchDataIfNeeded()
}

/** -------------------------------------------------
 * Bouton "Facturer le mois"
 * ------------------------------------------------- */
const showMonthlyInvoiceButton = computed(() => {
  // dernier jour du mois OU début de nouveau mois dans cette fin de semaine
  const weekEnd = timesheetStore.currentWeekEnd
  return (
    isLastDayOfMonth(weekEnd) || weekEnd.getDate() < 7
  )
})

const openInvoiceModal = () => {
  invoiceStore.showAutomaticModal = true
}

const handleNormalInvoice = async (invoiceData: any) => {
  try {
    await invoiceStore.createAutomaticInvoice(
      invoiceData
    )
    invoiceStore.showAutomaticModal = false
    await invoiceStore.fetchInvoices()
  } catch (error) {
    console.error(
      'Erreur lors de la création de la facture normale:',
      error
    )
  }
}

/** -------------------------------------------------
 * Navigation semaine + fetch
 * ------------------------------------------------- */
const goPrevWeek = async () => {
  timesheetStore.previousWeek()
  await fetchDataIfNeeded()
}
const goNextWeek = async () => {
  timesheetStore.nextWeek()
  await fetchDataIfNeeded()
}
const goCurrentWeek = async () => {
  timesheetStore.goToCurrentWeek()
  await fetchDataIfNeeded()
}

/** -------------------------------------------------
 * Lifecycle
 * ------------------------------------------------- */
onMounted(async () => {
  try {
    // On charge d'abord les clients
    await clientStore.fetchClients()

    // On choisit un client par défaut si pas encore choisi
    if (
      filteredClients.value.length > 0 &&
      !selectedClientId.value
    ) {
      selectedClientId.value =
        filteredClients.value[0].id
    }

    // Puis on fetch les timesheets pour la semaine en cours
    await fetchDataIfNeeded()

    // Enfin, on initialise select2 une seule fois
    await nextTick()
    initializeSelect2()
  } catch (error) {
    console.error(
      'Erreur lors du montage du composant:',
      error
    )
    toastStore.showToast(
      'Erreur lors du chargement des données',
      'error'
    )
  }
})

watch(
  () => clientStore.clients,
  async () => {
    // si la liste clients change, on réinitialise select2 proprement
    destroySelect2()
    await nextTick()
    initializeSelect2()
  },
  { deep: true }
)

// Sync visuel Select2 <-> valeur choisie
watch(
  () => selectedClientId.value,
  newValue => {
    if (
      clientSelect.value &&
      typeof $.fn.select2 === 'function' &&
      isSelect2Initialized.value
    ) {
      $(clientSelect.value)
        .val(newValue?.toString() || '')
        .trigger('change.select2')
    }
  }
)

onUnmounted(() => {
  destroySelect2()
})
</script>

<style scoped>
.timesheet-grid {
  @apply overflow-x-auto;
}

.grid-header-row,
.timesheet-row,
.weekly-totals-row {
  @apply grid grid-cols-[1fr_repeat(7,minmax(50px,1fr))_minmax(80px,1fr)_minmax(80px,1fr)];
}

@media (min-width: 640px) {
  .grid-header-row,
  .timesheet-row,
  .weekly-totals-row {
    @apply grid-cols-[1fr_repeat(7,minmax(80px,1fr))_minmax(100px,1fr)_minmax(100px,1fr)];
  }
}

@media (min-width: 1024px) {
  .grid-header-row,
  .timesheet-row,
  .weekly-totals-row {
    @apply grid-cols-[1fr_repeat(7,minmax(100px,1fr))_minmax(120px,1fr)_minmax(120px,1fr)];
  }
}

.client-column-header,
.day-column-header,
.total-column-header,
.actions-column-header,
.client-column,
.day-column,
.total-column,
.actions-column {
  @apply border-r border-gray-300 dark:border-gray-500;
}

.client-column-header:last-child,
.day-column-header:last-child,
.total-column-header:last-child,
.actions-column-header:last-child,
.client-column:last-child,
.day-column:last-child,
.total-column:last-child,
.actions-column:last-child {
  @apply border-r-0;
}

/* Select2 adaptation thème sombre */
.select2-container--default .select2-selection--single {
  @apply border border-gray-300 rounded-md shadow-sm p-2 text-sm dark:border-gray-600 dark:bg-gray-600 dark:text-white;
}

.select2-container--default
  .select2-selection--single:focus {
  @apply ring-2 ring-blue-500 border-transparent;
}

.select2-container--default
  .select2-selection--single
  .select2-selection__rendered {
  @apply text-gray-900 dark:text-white;
}

.select2-container--default
  .select2-selection--single
  .select2-selection__arrow {
  @apply right-2 top-1/2 transform -translate-y-1/2;
}

.select2-container--default .select2-dropdown {
  @apply border border-gray-300 rounded-md shadow-lg bg-white z-[1001] dark:bg-gray-700 dark:border-gray-600;
}

.select2-container--default
  .select2-results__option--highlighted[aria-selected] {
  @apply bg-blue-600 text-white dark:bg-blue-500;
}

.select2-container--default
  .select2-results__option {
  @apply text-sm text-gray-900 dark:text-white;
}
</style>
