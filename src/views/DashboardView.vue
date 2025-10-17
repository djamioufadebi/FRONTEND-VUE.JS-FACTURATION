<template>
  <div class="space-y-4 py-2 flex flex-col">
    <div v-if="showDashboardActions">
      <DashboardActions
        :clients="clientStore.clients"
        @download-summary="downloadSummary"
      />
    </div>
    <button v-if="!showDashboardActions" @click="showDashboardActions = true"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher les actions">
      <i class="fas fa-plus text-white"></i>
    </button>
    <div v-if="showDashboardSummary">
      <DashboardSummary :total-hours-this-week="timesheetStore.totalHoursThisWeek"
        :total-billable-hours-this-week="timesheetStore.totalBillableHoursThisWeek"
        :total-amount-this-week="timesheetStore.totalAmountThisWeek" :total-revenue="invoiceStore.totalRevenue"
        :total-expenses="expenseStore.totalExpenses" :profit="profit" :profit-after-taxes="profitAfterTaxes"
        :total-taxes="totalTaxes" :total-revenue-without-tax="totalRevenueWithoutTax" :TOTAL_TAX_RATE="TOTAL_TAX_RATE"
        :format-currency="formatCurrency" :total-clients="clientStore.clientsCount"
        :invoices-count="invoiceStore.invoicesCount" :margin="margin" :tps="tps" :tvq="tvq" />
    </div>
    <button v-if="!showDashboardSummary" @click="showDashboardSummary = true"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher le résumé">
      <i class="fas fa-clipboard-list text-white"></i>
    </button>
    <div v-if="showDashboardCharts">
      <DashboardCharts :initialize-charts="initializeCharts" :format-currency="formatCurrency"
        :client="filterStore.client" :clients="clientStore.clients" :currency="filterStore.currency"
        :filter-by="filterStore.filterBy" :total-clients="clientStore.clientsCount"
        :invoices-count="invoiceStore.invoicesCount" :total-expenses="expenseStore.totalExpenses"
        :total-revenue="invoiceStore.totalRevenue" />
    </div>
    <button v-if="!showDashboardCharts" @click="showDashboardCharts = true; initializeCharts()"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher les graphiques">
      <i class="fas fa-chart-bar text-white"></i>
    </button>
    <DashboardQuickInvoiceModal v-if="clientStore.clients.length > 0" :show="showQuickInvoiceModal"
      :clients="clientStore.clients" :loading="invoiceStore.loading" @close="showQuickInvoiceModal = false"
      @create="handleInvoiceCreate" @addClient="handleAddClient" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick, watch } from "vue";
import { debounce } from "lodash";
import { useClientStore } from "../stores/clients";
import { useInvoiceStore } from "../stores/invoices";
import { useExpenseStore } from "../stores/expenses";
import { useTimesheetStore } from "../stores/timesheets";
import DashboardActions from "../components/dashboard/DashboardActions.vue";
import DashboardSummary from "../components/dashboard/DashboardSummary.vue";
import DashboardCharts from "../components/dashboard/DashboardCharts.vue";
import DashboardQuickInvoiceModal from "../components/dashboard/DashboardQuickInvoiceModal.vue";
import { useToastStore } from "../stores/toast";
import { useFilterStore } from "../stores/filters";
import { api } from "../services/api";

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

const loading = ref(true);
const chartKey = ref(0);

const TPS_RATE = 5;
const TVQ_RATE = 9.975;
const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE;


const profit = computed(() => invoiceStore.totalRevenue - expenseStore.totalExpenses);
const profitAfterTaxes = computed(() => {
  const totalTaxes = (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100;
  return profit.value - totalTaxes;
});

const tps = computed(() => (invoiceStore.totalRevenue * TPS_RATE) / 100);
const tvq = computed(() => (invoiceStore.totalRevenue * TVQ_RATE) / 100);

// const margin = computed(() => (profit.value / invoiceStore.totalRevenue));

const margin = computed(() => {
  if (invoiceStore.totalRevenue === 0) {
    return 0; 
  }
  return profit.value / invoiceStore.totalRevenue;
});

const totalTaxes = computed(() => (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100);
const totalRevenueWithoutTax = computed(() => invoiceStore.totalRevenueWithoutTax);
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("fr-CA", { style: "currency", currency: filterStore.currency }).format(amount);
};

const initializeCharts = async () => {
  await nextTick();
  chartKey.value++;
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

const downloadSummary = async () => {
  try {
    const { startDate, endDate } = filterStore.dateRange;
    const params: {
      filter_by: string;
      client: string;
      currency: string;
      start_date?: string;
      end_date?: string;
    } = {
      filter_by: filterStore.filterBy,
      client: filterStore.client,
      currency: filterStore.currency,
      start_date: startDate,
      end_date: endDate,
    };

    const response = await api.get('/dashboard/summary', {
      params,
      responseType: 'blob',
    });

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dashboard_summary_${new Date().toISOString().slice(0, 10)}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    toastStore.showToast('Résumé téléchargé avec succès', 'success');
  } catch (error) {
    console.error('Erreur:', error);
    toastStore.showToast('Erreur lors du téléchargement du résumé', 'error');
  }
};

// Fonction centrale pour rafraîchir toutes les données du dashboard
const refreshDataBasedOnFilters = async () => {
  loading.value = true;
  
  const { startDate, endDate } = filterStore.dateRange;
  
  // MODIFICATION ICI : On mappe "startDate" et "endDate" vers "date_from" et "date_to"
  const apiFilters = {
    client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
    date_from: startDate, // Mapping de startDate vers date_from
    date_to: endDate,     // Mapping de endDate vers date_to
  };

  await Promise.all([
    invoiceStore.fetchInvoices(apiFilters),
    expenseStore.fetchExpenses(apiFilters),
    // Le store timesheet est aussi mis à jour avec les bonnes dates
    timesheetStore.fetchTimesheets(apiFilters),
  ]);

  await initializeCharts();
  loading.value = false;
};

const debouncedRefresh = debounce(refreshDataBasedOnFilters, 300);

watch(
  () => [filterStore.filterBy, filterStore.client, filterStore.currency, filterStore.dateRange],
  () => {
    debouncedRefresh();
  },
  { deep: true }
);

onMounted(async () => {
  loading.value = true;
  await clientStore.fetchClients();
  await refreshDataBasedOnFilters();
  loading.value = false;

  window.addEventListener("allCardsCollapsed-summary", () => { showDashboardSummary.value = false; });
  window.addEventListener("someCardsVisible-summary", () => { showDashboardSummary.value = true; });
  window.addEventListener("allCardsCollapsed-charts", () => { showDashboardCharts.value = false; });
  window.addEventListener("someCardsVisible-charts", () => { showDashboardCharts.value = true; });
});
</script>