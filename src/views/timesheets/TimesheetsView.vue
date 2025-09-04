<template>
  <div class="space-y-6">
    <div v-if="timesheetStore.loading" class="text-center py-2 text-blue-600">
      Chargement en cours...
    </div>
    <div v-if="timesheetStore.error" class="text-center py-2 text-red-500">
      {{ timesheetStore.error }}
    </div>
    <TimesheetStats
      :total-hours="timesheetStore.totalHoursThisWeek"
      :total-billable-hours="timesheetStore.totalBillableHoursThisWeek"
      :total-amount="timesheetStore.totalAmountThisWeek"
      :efficiency-rate="efficiencyRate"
      :format-currency="formatCurrency"
    />
    <div class="card w-full">
      <div class="card-header flex justify-between items-center p-2 sm:p-6">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">
          Feuilles de temps
        </h3>
        <button
          @click="navigateToCreate"
          class="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-50"
          :disabled="loading"
          aria-label="Créer une nouvelle feuille de temps"
        >
          <PlusIcon class="h-5 w-5 mr-2" />
          Nouvelle Feuille
        </button>
      </div>
      <div class="p-1 sm:p-6">
        <!-- Navigation Bar -->
        <div class="navigation-bar flex flex-col sm:flex-row justify-between items-center mb-2 sm:mb-4">
          <button
            @click="timesheetStore.previousWeek(); fetchData()"
            :disabled="loading"
            class="nav-btn flex items-center gap-3 px-4 py-2 border border-gray-300 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto mb-2 sm:mb-0 dark:border-gray-700 dark:bg-blue-700 dark:hover:bg-blue-800"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
            Précédente
          </button>
          <div class="week-info text-center font-bold mb-2 sm:mb-0 w-full sm:w-auto px-2 dark:text-white dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700">
            {{ formatWeekRange(timesheetStore.currentWeekStart, timesheetStore.currentWeekEnd) }}
          </div>
          <button
            @click="timesheetStore.goToCurrentWeek(); fetchData()"
            :disabled="loading"
            class="current-week-btn px-2 sm:px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto mb-2 sm:mb-0 dark:bg-blue-700 dark:hover:bg-blue-800"
          >
            Semaine actuelle
          </button>
          <button
            @click="timesheetStore.nextWeek(); fetchData()"
            :disabled="loading"
            class="nav-btn flex items-center gap-3 px-4 py-2 border border-gray-300 rounded text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto dark:border-gray-700 dark:bg-blue-700 dark:hover:bg-blue-800"
          >
            Suivante
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <!-- Client Selection -->
        <div class="client-selection-container mb-4">
          <select
            id="clientSelect"
            ref="clientSelect"
            class="w-full sm:w-[300px] px-2 sm:px-3 py-2 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all dark:bg-gray-600 dark:text-white dark:border-gray-700"
          >
            <option value="" disabled>Sélectionner un client</option>
            <option
              v-for="client in filteredClients"
              :key="client.id"
              :value="client.id"
              :selected="client.id === selectedClientId"
            >
              {{ client.name }} - {{ formatCurrency(Number(client.hourly_rate) || 0) }}/h ({{ client.weekly_working_hours || 0 }}h/semaine)
            </option>
          </select>
        </div>
        <!-- Calendar Grid -->
        <div v-if="loading" class="card-body p-0">
          <div class="flex items-center justify-center py-4 sm:py-6" role="status">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span class="ml-2 text-gray-600 dark:text-gray-300">Chargement...</span>
          </div>
        </div>
        <div v-else-if="!selectedClientId || !selectedTimesheet" class="card-body p-0 text-center">
          <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900 dark:text-white">
            {{ selectedClientId ? "Aucune feuille de temps pour ce client" : "Sélectionnez un client" }}
          </p>
          <p v-if="!selectedClientId" class="text-gray-500 dark:text-gray-400">
            Choisissez un client pour afficher sa feuille de temps
          </p>
          <button
            v-if="!selectedClientId"
            @click="navigateToCreate"
            class="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            aria-label="Créer une feuille de temps"
          >
            Créer feuille de temps
          </button>
        </div>
        <div v-else class="overflow-x-auto">
          <div v-if="selectedTimesheet" class="timesheet-grid">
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
                <div class="day-name text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                  {{ day.shortName }}
                </div>
                <div class="day-number text-xs sm:text-sm text-gray-500 dark:text-gray-400">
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
            <transition
              enter-active-class="transition ease-out duration-200"
              enter-from-class="transform opacity-0 scale-95"
              enter-to-class="transform opacity-100 scale-100"
              leave-active-class="transition ease-in duration-150"
              leave-from-class="transform opacity-100 scale-100"
              leave-to-class="transform opacity-0 scale-95"
            >
              <div
                v-if="selectedTimesheet"
                class="timesheet-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr),minmax(120px,1fr)] gap-0 py-1 sm:py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-700"
              >
                <div
                  class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500"
                >
                  <span class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                    {{ selectedTimesheet.client.name || 'Inconnu' }}
                  </span>
                </div>
                <div
                  v-for="day in timesheetStore.weekDays"
                  :key="day.date"
                  class="day-column p-0.5 sm:p-1 border-r border-gray-200 dark:border-gray-500"
                  :class="{ 'bg-gray-50 dark:bg-gray-700': day.isWeekend }"
                >
                  <TimesheetCell
                    :date="day.date"
                    :client-id="selectedTimesheet.client_id"
                    :entry="getEntryForDay(selectedTimesheet, day.date)"
                    :hourly-rate="Number(selectedTimesheet.client.hourly_rate) || 0"
                    :read-only="true"
                  />
                </div>
                <div
                  class="total-column p-1 sm:p-2 text-center border-r border-gray-200 dark:border-gray-500 dark:bg-gray-600 dark:text-white"
                >
                  <div class="row-total space-y-0.5 sm:space-y-1">
                    <div class="total-hours text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                      {{ Number(selectedTimesheet.total_hours) || 0 }}h
                    </div>
                    <div
                      class="total-amount text-xs sm:text-sm text-green-600 font-medium dark:text-green-400"
                    >
                      {{ formatCurrency(selectedTimesheet.is_billable ? Number(selectedTimesheet.total_amount) || 0 : 0) }}
                    </div>
                  </div>
                </div>
                <div
                  v-if="selectedTimesheet"
                  class="actions-column p-1 sm:p-2 text-right dark:bg-gray-600 dark:text-white"
                >
                  <DropdownButton
                    button-text="Actions"
                    :items="[
                      { label: 'Voir', type: 'router-link', to: `/timesheets/${selectedTimesheet.id}/show` },
                      { label: 'Supprimer', action: () => deleteTimesheet(selectedTimesheet), colorClass: 'text-red-600' },
                      ...(selectedTimesheet.status !== 'invoiced' && selectedTimesheet.is_billable && !selectedTimesheet.invoiced
                        ? [{ label: 'Facturer', action: () => generateInvoice(selectedTimesheet), colorClass: 'text-green-600' }]
                        : []),
                    ]"
                    class="w-28"
                  />
                </div>
              </div>
            </transition>
            <div
              class="weekly-totals-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr),minmax(120px,1fr)] gap-0 pt-1 sm:pt-2 border-t-2 border-gray-300 bg-gray-50 rounded-b-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <div
                class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500"
              >
                <strong class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                  Total semaine
                </strong>
              </div>
              <div
                v-for="day in timesheetStore.weekDays"
                :key="day.date"
                class="day-column p-0.5 sm:p-1 text-center border-r border-gray-200 dark:border-gray-500"
                :class="{ 'bg-gray-100 dark:bg-gray-600': day.isWeekend }"
              >
                <div class="daily-total text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                  {{ getDayTotal(day.date) }}h
                </div>
              </div>
              <div
                class="total-column p-1 sm:p-2 text-center dark:bg-gray-700 dark:text-white"
              ></div>
              <div
                class="actions-column p-1 sm:p-2 text-center dark:bg-gray-700 dark:text-white"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <QuickInvoiceModal
      :show="showQuickInvoiceModal"
      :loading="timesheetStore.loading"
      :clients="clientStore.clients"
      @close="showQuickInvoiceModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue';
import { ClockIcon, PlusIcon } from '@heroicons/vue/24/outline';
import DropdownButton from '../../components/ui/DropdownButton.vue';
import TimesheetStats from '../../components/timesheets/TimesheetStats.vue';
import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue';
import TimesheetCell from './TimesheetCell.vue';
import { useRouter } from 'vue-router';
import { useTimesheetStore } from '../../stores/timesheets';
import { useClientStore } from '../../stores/clients';
import { useToastStore } from '../../stores/toast';
import type { Timesheet, TimesheetEntry } from '../../stores/timesheets';
import { format } from 'date-fns';


const router = useRouter();
const timesheetStore = useTimesheetStore();
const clientStore = useClientStore();
const toastStore = useToastStore();

const showQuickInvoiceModal = ref(false);
const selectedClientId = ref<number | null>(null);
const clientSelect = ref<HTMLSelectElement | null>(null);
const loading = computed(() => timesheetStore.loading || clientStore.loading);

const efficiencyRate = computed(() => {
  const total = timesheetStore.totalHoursThisWeek;
  const billable = timesheetStore.totalBillableHoursThisWeek;
  return total > 0 ? Math.round((billable / total) * 100) : 0;
});

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(amount);
};

const formatWeekRange = (start: Date, end: Date) => {
  return `${format(start, 'd MMM')} - ${format(end, 'd MMM yyyy')}`;
};

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-600 dark:text-yellow-200',
    submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-600 dark:text-blue-200',
    approved: 'bg-green-100 text-green-800 dark:bg-green-600 dark:text-green-200',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-600 dark:text-red-200',
    invoiced: 'bg-purple-100 text-purple-800 dark:bg-purple-600 dark:text-purple-200',
  };
  return classes[status as keyof typeof classes] || classes.draft;
};

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    pending: 'En attente',
    submitted: 'Soumise',
    approved: 'Approuvée',
    rejected: 'Rejetée',
    invoiced: 'Facturée',
  };
  return labels[status as keyof typeof labels] || status;
};

// Filter non-spontaneous clients
const filteredClients = computed(() => {
  return clientStore.clients?.filter(c => c.spontaneous === false) || [];
});

// Map timesheets for display with type safety
const mappedTimesheets = computed(() => {
  return timesheetStore.timesheets.map((timesheet) => {
    const client = timesheet.client || {
      id: timesheet.client_id,
      name: 'Inconnu',
      hourly_rate: '0',
    };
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
    };
  });
});

// Select timesheet for the chosen client
const selectedTimesheet = computed(() => {
  if (!selectedClientId.value) return null;
  const timesheet = mappedTimesheets.value.find(
    (ts) => ts.client_id === selectedClientId.value
  ) || null;
  console.log('Selected Timesheet:', timesheet); // Debug log
  return timesheet;
});

const getEntryForDay = (timesheet: any, date: string): TimesheetEntry | null => {
  return timesheet?.entries?.find((entry: TimesheetEntry) => entry.date === date) || null;
};

const getDayTotal = (date: string): number => {
  if (!selectedTimesheet.value) return 0;
  const entry = getEntryForDay(selectedTimesheet.value, date);
  return Number(entry?.hours) || 0;
};

const navigateToCreate = () => {
  router.push({ name: 'createTimesheet' });
};

const fetchData = async () => {
  try {
    console.log('Fetching timesheets for client:', selectedClientId.value, 'week:', timesheetStore.currentWeekStart);
    await timesheetStore.fetchTimesheets({ client_id: selectedClientId.value });
    await nextTick();
    initializeSelect2();
  } catch (error) {
    console.error('Erreur lors du rechargement des données:', error);
    toastStore.showToast('Erreur lors du chargement des données', 'error');
  }
};

const deleteTimesheet = async (timesheet: { id: number }) => {
  if (!timesheet?.id) {
    toastStore.showToast('Aucune feuille de temps sélectionnée', 'error');
    return;
  }
  if (confirm('Voulez-vous vraiment supprimer cette feuille de temps ?')) {
    try {
      const success = await timesheetStore.deleteTimesheet(timesheet.id);
      if (success) {
        toastStore.showToast('Feuille de temps supprimée avec succès !', 'success');
        selectedClientId.value = null;
        await fetchData();
      } else {
        toastStore.showToast('Erreur lors de la suppression', 'error');
      }
    } catch (error) {
      toastStore.showToast('Erreur lors de la suppression', 'error');
      console.error('Erreur deleteTimesheet:', error);
    }
  }
};

const generateInvoice = async (timesheet: { id: number }) => {
  if (!timesheet?.id) {
    toastStore.showToast('Aucune feuille de temps sélectionnée', 'error');
    return;
  }
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    try {
      const invoice = await timesheetStore.generateTimesheetInvoice(timesheet.id, false);
      if (invoice && invoice.id) {
        toastStore.showToast('Facture générée avec succès !', 'success');
        await fetchData();
      } else {
        toastStore.showToast('Échec de la génération de la facture', 'error');
      }
    } catch (error) {
      toastStore.showToast('Échec de la génération de la facture', 'error');
      console.error('Erreur generateInvoice:', error);
    }
  }
};

const handleClientSelection = async (clientId: number) => {
  if (!isNaN(clientId)) {
    selectedClientId.value = clientId;
    if (clientSelect.value && typeof $.fn.select2 === 'function') {
      $(clientSelect.value).val(clientId.toString()).trigger('change');
    }
  } else {
    selectedClientId.value = null;
  }
  await fetchData();
};

const initializeSelect2 = async () => {
  console.log('Initialisation de Select2, jQuery:', typeof $ === 'function', 'Select2:', typeof $.fn.select2 === 'function');
  if (clientSelect.value && typeof $.fn.select2 === 'function') {
    try {
      await nextTick();
      $(clientSelect.value).select2({
        placeholder: 'Rechercher un client',
        allowClear: true,
        width: '100%',
        dropdownParent: $(clientSelect.value).closest('.client-selection-container'),
        theme: 'default',
      })
        .on('select2:select', async (e: Event) => {
          const target = e.target as HTMLSelectElement;
          const selectedValue = $(target).val();
          const clientId = selectedValue ? parseInt(selectedValue as string) : NaN;
          await handleClientSelection(clientId);
        })
        .on('select2:unselect', async () => {
          await handleClientSelection(NaN);
        });
      $(clientSelect.value).val(selectedClientId.value?.toString() || '').trigger('change');
    } catch (e) {
      console.error('Erreur lors de l\'initialisation de Select2:', e);
      toastStore.showToast('Erreur lors de l\'initialisation du sélecteur de clients', 'error');
    }
  } else {
    console.warn('Select2 ou jQuery non chargé correctement.');
    toastStore.showToast('Sélecteur de clients non initialisé', 'warning');
  }
};

const destroySelect2 = () => {
  if (clientSelect.value && typeof $.fn.select2 === 'function') {
    try {
      $(clientSelect.value).select2('destroy').off();
    } catch (e) {
      console.warn('Erreur lors de la destruction de Select2:', e);
    }
  }
};

onMounted(async () => {
  try {
    await Promise.all([
      timesheetStore.fetchTimesheets({ client_id: selectedClientId.value }),
      clientStore.fetchClients(),
    ]);
    await nextTick();
    initializeSelect2();
    if (filteredClients.value.length > 0 && !selectedClientId.value) {
      await handleClientSelection(filteredClients.value[0].id);
    }
  } catch (error) {
    console.error('Erreur lors du montage du composant:', error);
    toastStore.showToast('Erreur lors du chargement des données', 'error');
  }
});

watch(() => clientStore.clients, async () => {
  destroySelect2();
  await nextTick();
  initializeSelect2();
}, { deep: true });

watch(() => selectedClientId.value, async (newValue) => {
  if (clientSelect.value && typeof $.fn.select2 === 'function') {
    $(clientSelect.value).val(newValue?.toString() || '').trigger('change');
  }
  await fetchData();
});

onUnmounted(() => {
  destroySelect2();
});
</script>

<style scoped>
.timesheet-grid {
  @apply overflow-x-auto;
}

.grid-header-row,
.timesheet-row,
.weekly-totals-row {
  @apply grid;
  grid-template-columns: 1fr repeat(7, minmax(50px, 1fr)) minmax(80px, 1fr) minmax(80px, 1fr);
}

@media (min-width: 640px) {
  .grid-header-row,
  .timesheet-row,
  .weekly-totals-row {
    grid-template-columns: 1fr repeat(7, minmax(80px, 1fr)) minmax(100px, 1fr) minmax(100px, 1fr);
  }
}

@media (min-width: 1024px) {
  .grid-header-row,
  .timesheet-row,
  .weekly-totals-row {
    grid-template-columns: 1fr repeat(7, minmax(100px, 1fr)) minmax(120px, 1fr) minmax(120px, 1fr);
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

/* Styles pour Select2 */
.select2-container--default .select2-selection--single {
  @apply border border-gray-300 rounded-md shadow-sm p-2 text-sm dark:border-gray-600 dark:bg-gray-600 dark:text-white;
}

.select2-container--default .select2-selection--single:focus {
  @apply ring-2 ring-blue-500 border-transparent;
}

.select2-container--default .select2-selection--single .select2-selection__rendered {
  @apply text-gray-900 dark:text-white;
}

.select2-container--default .select2-selection--single .select2-selection__arrow {
  @apply right-2 top-1/2 transform -translate-y-1/2;
}

.select2-container--default .select2-dropdown {
  @apply border border-gray-300 rounded-md shadow-lg bg-white z-[1001] dark:bg-gray-700 dark:border-gray-600;
}

.select2-container--default .select2-results__option--highlighted[aria-selected] {
  @apply bg-blue-600 text-white dark:bg-blue-500;
}

.select2-container--default .select2-results__option {
  @apply text-sm text-gray-900 dark:text-white;
}
</style>
