<template>
  <div class="space-y-4 py-2 flex flex-col">
    <div v-if="showDashboardActions">
      <DashboardActions
        :clients="clientStore.clients"
        @filterByChanged="handleFilterChange('filterBy', $event)"
        @clientChanged="handleFilterChange('client', $event)"
        @currencyChanged="handleFilterChange('currency', $event)"
      />
    </div>
    <button
      v-if="!showDashboardActions"
      @click="showDashboardActions = true"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher les actions"
    >
      <i class="fas fa-plus text-white"></i>
    </button>
    <div v-if="showDashboardSummary">
      <DashboardSummary
        :total-hours-this-week="timesheetStore.totalHoursThisWeek"
        :total-billable-hours-this-week="timesheetStore.totalBillableHoursThisWeek"
        :total-amount-this-week="timesheetStore.totalAmountThisWeek"
        :total-revenue="invoiceStore.totalRevenue"
        :total-expenses="expenseStore.totalExpenses"
        :profit="profit"
        :profit-after-taxes="profitAfterTaxes"
        :total-taxes="totalTaxes"
        :total-revenue-without-tax="totalRevenueWithoutTax"
        :TOTAL_TAX_RATE="TOTAL_TAX_RATE"
        :format-currency="formatCurrency"
        :total-clients="clientStore.clientsCount"
        :invoices-count="invoiceStore.invoicesCount"
      />
    </div>
    <button
      v-if="!showDashboardSummary"
      @click="showDashboardSummary = true"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher le résumé"
    >
      <i class="fas fa-clipboard-list text-white"></i>
    </button>
    <div v-if="showDashboardCharts">
      <DashboardCharts
        :initialize-charts="initializeCharts"
        :format-currency="formatCurrency"
        :client="filterStore.client"
        :clients="clientStore.clients"
        :currency="filterStore.currency"
        :filter-by="filterStore.filterBy"
        :total-clients="clientStore.clientsCount"
        :invoices-count="invoiceStore.invoicesCount"
        :total-expenses="expenseStore.totalExpenses"
        :total-revenue="invoiceStore.totalRevenue"
      />
    </div>
    <button
      v-if="!showDashboardCharts"
      @click="showDashboardCharts = true; initializeCharts()"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher les graphiques"
    >
      <i class="fas fa-chart-bar text-white"></i>
    </button>
    <DashboardQuickInvoiceModal
      v-if="clientStore.clients.length > 0"
      :show="showQuickInvoiceModal"
      :clients="clientStore.clients"
      :loading="invoiceStore.loading"
      @close="showQuickInvoiceModal = false"
      @create="handleInvoiceCreate"
      @addClient="handleAddClient"
    />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, nextTick } from "vue";
import { debounce } from "lodash"; // Ajoutez lodash via npm ou CDN
import { useClientStore } from "../stores/clients";
import { useInvoiceStore } from "../stores/invoices";
import { useExpenseStore } from "../stores/expenses";
import { useTimesheetStore } from "../stores/timesheets";
import DashboardActions from "../components/dashboard/DashboardActions.vue";
import DashboardSummary from "../components/dashboard/DashboardSummary.vue";
import DashboardCharts from "../components/dashboard/DashboardCharts.vue";
import DashboardQuickInvoiceModal from "../components/dashboard/DashboardQuickInvoiceModal.vue";
import { useToastStore } from "../stores/toast";
import { useFilterStore, type FilterBy, type Currency } from "../stores/filters";

const toastStore = useToastStore();
const clientStore = useClientStore();
const invoiceStore = useInvoiceStore();
const expenseStore = useExpenseStore();
const timesheetStore = useTimesheetStore();
const filterStore = useFilterStore();
const showQuickInvoiceModal = ref(false);
const showDashboardSummary = ref(true);
const showDashboardCharts = ref(true);
const showDashboardActions = ref(true);

const TPS_RATE = 5;
const TVQ_RATE = 9.975;
const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE;

const profit = computed(() => invoiceStore.totalRevenue - expenseStore.totalExpenses);
const profitAfterTaxes = computed(() => {
  const totalTaxes = (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100;
  return profit.value - totalTaxes;
});
const totalTaxes = computed(() => (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100);
const totalRevenueWithoutTax = computed(() => invoiceStore.totalRevenueWithoutTax);
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("fr-CA", { style: "currency", currency: filterStore.currency }).format(amount);
};
const initializeCharts = async () => {
  await nextTick();
};

const handleInvoiceCreate = async (formData: any) => {
  await invoiceStore.createSpontaneousInvoice(formData);
  toastStore.showToast("Facture rapide créée avec succès", "success");
  showQuickInvoiceModal.value = false;
};

const handleAddClient = async (clientData: any) => {
  await clientStore.createClient(clientData);
  toastStore.showToast("Client ajouté avec succès", "success");
  showQuickInvoiceModal.value = false;
};

const handleFilterChange = debounce((filterType: string, value: string) => {
  switch (filterType) {
    case "filterBy":
      filterStore.setFilterBy(value as FilterBy);
      break;
    case "client":
      filterStore.setClient(value);
      break;
    case "currency":
      filterStore.setCurrency(value as Currency);
      break;
  }
  refreshData();
}, 500); // Délai de 500 ms pour debounce

const refreshData = async () => {
  const currentFilters = {
    client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
    filter_by: filterStore.filterBy,
    start_date: filterStore.customFilter.startDate,
    end_date: filterStore.customFilter.endDate,
  };
  await Promise.all([
    invoiceStore.fetchInvoices(currentFilters),
    expenseStore.fetchExpenses(currentFilters),
    timesheetStore.fetchTimesheets(currentFilters),
  ]);
  initializeCharts();
};

onMounted(async () => {
  await Promise.all([
    clientStore.fetchClients(),
    invoiceStore.fetchInvoices(),
    expenseStore.fetchExpenses(),
    timesheetStore.fetchTimesheets(),
  ]);
  initializeCharts();

  window.addEventListener("allCardsCollapsed-summary", () => {
    showDashboardSummary.value = false;
  });
  window.addEventListener("someCardsVisible-summary", () => {
    showDashboardSummary.value = true;
  });
  window.addEventListener("allCardsCollapsed-charts", () => {
    showDashboardCharts.value = false;
  });
  window.addEventListener("someCardsVisible-charts", () => {
    showDashboardCharts.value = true;
  });
});
</script>

<!-- <script setup lang="ts">
import { computed, onMounted, ref, nextTick } from "vue";
import { useClientStore } from "../stores/clients";
import { useInvoiceStore } from "../stores/invoices";
import { useExpenseStore } from "../stores/expenses";
import { useTimesheetStore } from "../stores/timesheets";
import DashboardActions from "../components/dashboard/DashboardActions.vue";
import DashboardSummary from "../components/dashboard/DashboardSummary.vue";
import DashboardCharts from "../components/dashboard/DashboardCharts.vue";
import DashboardQuickInvoiceModal from "../components/dashboard/DashboardQuickInvoiceModal.vue";
import { useToastStore } from "../stores/toast";
import { useFilterStore, type FilterBy, type Currency } from "../stores/filters";

const toastStore = useToastStore();
const clientStore = useClientStore();
const invoiceStore = useInvoiceStore();
const expenseStore = useExpenseStore();
const timesheetStore = useTimesheetStore();
const filterStore = useFilterStore();
const showQuickInvoiceModal = ref(false);
const showDashboardSummary = ref(true);
const showDashboardCharts = ref(true);
const showDashboardActions = ref(true);

const TPS_RATE = 5;
const TVQ_RATE = 9.975;
const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE;

const profit = computed(() => invoiceStore.totalRevenue - expenseStore.totalExpenses);
const profitAfterTaxes = computed(() => {
  const totalTaxes = (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100;
  return profit.value - totalTaxes;
});
const totalTaxes = computed(() => (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100);
const totalRevenueWithoutTax = computed(() => invoiceStore.totalRevenueWithoutTax);
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("fr-CA", { style: "currency", currency: filterStore.currency }).format(amount);
};
const initializeCharts = async () => {
  await nextTick();
};

const handleInvoiceCreate = async (formData: any) => {
  await invoiceStore.createSpontaneousInvoice(formData);
  toastStore.showToast("Facture rapide créée avec succès", "success");
  showQuickInvoiceModal.value = false;
};

const handleAddClient = async (clientData: any) => {
  await clientStore.createClient(clientData);
  toastStore.showToast("Client ajouté avec succès", "success");
  showQuickInvoiceModal.value = false; // Assurez-vous que le modal se ferme
};

const handleFilterChange = (filterType: string, value: string) => {
  switch (filterType) {
    case "filterBy":
      filterStore.setFilterBy(value as FilterBy);
      break;
    case "client":
      filterStore.setClient(value);
      break;
    case "currency":
      filterStore.setCurrency(value as Currency);
      break;
  }
  // Rafraîchir les données après changement de filtre
  refreshData();
};

const refreshData = async () => {
  await Promise.all([
    invoiceStore.fetchInvoices({
      client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
      filter_by: filterStore.filterBy,
      customFilter: filterStore.customFilter.startDate && filterStore.customFilter.endDate 
        ? filterStore.customFilter 
        : null,
    }),
    expenseStore.fetchExpenses({
      client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
      filter_by: filterStore.filterBy,
      start_date: filterStore.customFilter.startDate,
      end_date: filterStore.customFilter.endDate,
    }),
    timesheetStore.fetchTimesheets({
      client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
      date_from: filterStore.customFilter.startDate,
      date_to: filterStore.customFilter.endDate,
    }),
  ]);
  initializeCharts();
};

onMounted(async () => {
  await Promise.all([
    clientStore.fetchClients(),
    invoiceStore.fetchInvoices(),
    expenseStore.fetchExpenses(),
    timesheetStore.fetchTimesheets(),
  ]);
  initializeCharts();

  // Écouteurs pour les cartes
  window.addEventListener("allCardsCollapsed-summary", () => {
    showDashboardSummary.value = false;
  });
  window.addEventListener("someCardsVisible-summary", () => {
    showDashboardSummary.value = true;
  });
  window.addEventListener("allCardsCollapsed-charts", () => {
    showDashboardCharts.value = false;
  });
  window.addEventListener("someCardsVisible-charts", () => {
    showDashboardCharts.value = true;
  });
});
</script> -->