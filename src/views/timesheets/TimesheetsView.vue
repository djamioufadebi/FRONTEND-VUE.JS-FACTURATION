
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
          Feuilles de temps ({{ paginatedTimesheets.length }})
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
        <!-- Permanent Filters Section -->
        <div class="bg-gray-50 p-4 rounded-lg shadow-sm mb-6 dark:bg-gray-700 dark:border-gray-600">
          <TimesheetFilters />
        </div>
        <!-- Calendar Grid -->
        <div v-if="loading" class="card-body p-0">
          <div class="flex items-center justify-center py-4 sm:py-6" role="status">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span class="ml-2 text-gray-600 dark:text-gray-300">Chargement...</span>
          </div>
        </div>
        <div v-else-if="paginatedTimesheets.length === 0" class="card-body p-0 text-center">
          <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900 dark:text-white">Aucune feuille de temps</p>
          <p class="text-gray-500 dark:text-gray-400">Créez votre première feuille de temps</p>
          <button
            @click="navigateToCreate"
            class="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
            aria-label="Créer une feuille de temps"
          >
            Créer feuille de temps
          </button>
        </div>
        <div v-else class="overflow-x-auto">
          <div class="timesheet-grid">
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
            <div
              v-for="(timesheet, rowIndex) in paginatedTimesheets"
              :key="timesheet.id"
              class="timesheet-row grid grid-cols-[1fr,repeat(7,minmax(50px,1fr)),minmax(80px,1fr),minmax(80px,1fr)] sm:grid-cols-[1fr,repeat(7,minmax(80px,1fr)),minmax(100px,1fr),minmax(100px,1fr)] md:grid-cols-[1fr,repeat(7,minmax(100px,1fr)),minmax(120px,1fr),minmax(120px,1fr)] gap-0 py-1 sm:py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200 dark:bg-gray-600 dark:text-white dark:border-gray-700"
            >
              <div
                class="client-column p-1 sm:p-2 border-r border-gray-200 dark:border-gray-500"
              >
                <span class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                  {{ timesheet.client.name || 'Inconnu' }}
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
                  :client-id="timesheet.client_id"
                  :entry="getEntryForDay(timesheet, day.date)"
                  :hourly-rate="timesheet.client.hourly_rate || 0"
                  :read-only="true"
                />
              </div>
              <div
                class="total-column p-1 sm:p-2 text-center border-r border-gray-200 dark:border-gray-500 dark:bg-gray-600 dark:text-white"
              >
                <div class="row-total space-y-0.5 sm:space-y-1">
                  <div class="total-hours text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                    {{ timesheet.total_hours }}h
                  </div>
                  <div
                    class="total-amount text-xs sm:text-sm text-green-600 font-medium dark:text-green-400"
                  >
                    {{ formatCurrency(timesheet.is_billable ? timesheet.total_amount : 0) }}
                  </div>
                </div>
              </div>
              <div
                class="actions-column p-1 sm:p-2 text-right dark:bg-gray-600 dark:text-white"
              >
                <DropdownButton
                  button-text="Actions"
                  :items="[
                    { label: 'Voir', type: 'router-link', to: `/timesheets/${timesheet.id}/show` },
                    { label: 'Supprimer', action: () => deleteTimesheet(timesheet.id), colorClass: 'text-red-600' },
                    ...(timesheet.status !== 'invoiced' && timesheet.is_billable && !timesheet.invoiced
                      ? [{ label: 'Facturer', action: () => generateInvoice(timesheet), colorClass: 'text-green-600' }]
                      : []),
                  ]"
                  class="w-28"
                />
              </div>
            </div>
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
          <div class="flex justify-between items-center mt-3">
            <select
              v-model="perPage"
              @change="setPerPage(perPage)"
              class="border-gray-300 rounded-md shadow-sm text-xs focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 dark:bg-gray-600 dark:text-white dark:border-gray-600"
            >
              <option v-for="pageSize in [5, 10, 20, 50]" :key="pageSize" :value="pageSize">
                {{ pageSize }} par page
              </option>
            </select>
            <div class="flex space-x-1">
              <button
                @click="setPage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500"
                aria-label="Page précédente"
              >
                Précédent
              </button>
              <button
                @click="setPage(currentPage + 1)"
                :disabled="paginatedTimesheets.length < perPage"
                class="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-500"
                aria-label="Page suivante"
              >
                Suivant
              </button>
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
import { ref, computed, onMounted } from 'vue';
import { ClockIcon, PlusIcon } from '@heroicons/vue/24/outline';
import DropdownButton from '../../components/ui/DropdownButton.vue';
import TimesheetFilters from '../../components/timesheets/TimesheetFilters.vue';
import TimesheetStats from '../../components/timesheets/TimesheetStats.vue';
import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue';
import TimesheetCell from './TimesheetCell.vue';
import { useRouter } from 'vue-router';
import { useTimesheetStore } from '../../stores/timesheets';
import { useClientStore } from '../../stores/clients';
import { useToastStore } from '../../stores/toast';
import type { TimesheetEntry } from '../../stores/timesheets';

const router = useRouter();
const timesheetStore = useTimesheetStore();
const clientStore = useClientStore();
const toastStore = useToastStore();

const showQuickInvoiceModal = ref(false);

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

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200',
    submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-600 dark:text-blue-200',
    approved: 'bg-green-100 text-green-800 dark:bg-green-600 dark:text-green-200',
    invoiced: 'bg-purple-100 text-purple-800 dark:bg-purple-600 dark:text-purple-200',
  };
  return classes[status as keyof typeof classes] || classes.draft;
};

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée',
  };
  return labels[status as keyof typeof labels] || status;
};

const mappedTimesheets = computed(() => {
  return timesheetStore.timesheets.map((timesheet) => {
    const client = timesheet.client || { hourly_rate: 0, name: 'Inconnu' };
    return {
      id: timesheet.id,
      date: timesheet.date,
      total_hours: timesheet.total_hours,
      is_billable: timesheet.is_billable,
      invoiced: timesheet.invoiced || false,
      total_amount: timesheet.total_amount,
      status: timesheet.status,
      client: {
        id: timesheet.client_id,
        hourly_rate: client.hourly_rate ? parseFloat(client.hourly_rate.toString()) : 0,
        name: client.name || 'Client inconnu',
      },
      entries: timesheet.entries,
    };
  });
});

const paginatedTimesheets = computed(() => {
  const start = (timesheetStore.currentPage - 1) * timesheetStore.perPage;
  const end = start + timesheetStore.perPage;
  return mappedTimesheets.value.slice(start, end);
});

const getEntryForDay = (timesheet: any, date: string): TimesheetEntry | null => {
  return timesheet.entries.find((entry: TimesheetEntry) => entry.date === date) || null;
};

const getDayTotal = (date: string): number => {
  return paginatedTimesheets.value.reduce((sum, timesheet) => {
    const entry = getEntryForDay(timesheet, date);
    return sum + (entry?.hours || 0);
  }, 0);
};

const navigateToCreate = () => {
  router.push({ name: 'createTimesheet' });
};

const deleteTimesheet = async (timesheetId: number) => {
  if (confirm('Voulez-vous vraiment supprimer cette feuille de temps ?')) {
    await timesheetStore.deleteTimesheet(timesheetId);
    toastStore.showToast('Feuille de temps supprimée avec succès !', 'success');
    await timesheetStore.fetchTimesheets();
  }
};

const generateInvoice = async (timesheet: any) => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateTimesheetInvoice(timesheet.id, false);
    if (invoice && invoice.id) {
      toastStore.showToast('Facture générée avec succès !', 'success');
      await timesheetStore.fetchTimesheets();
    } else {
      toastStore.showToast('Échec de la génération de la facture', 'error');
    }
  }
};

onMounted(async () => {
  await Promise.all([
    timesheetStore.fetchTimesheets(),
    clientStore.fetchClients(),
  ]);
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
</style>
