<template>
  <div class="space-y-4 py-2 flex flex-col">
    <div v-if="showDashboardActions">
      <DashboardActions
        :clients="clientStore.clients"
        @filterByChanged="filterStore.setFilterBy($event)"
        @clientChanged="filterStore.setClient($event)"
        @currencyChanged="filterStore.setCurrency($event)"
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
import { computed, onMounted, ref, nextTick, watch } from "vue";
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

const toastStore = useToastStore();
const clientStore = useClientStore();
const invoiceStore = useInvoiceStore();
const expenseStore = useExpenseStore();
const timesheetStore = useTimesheetStore();
const filterStore = useFilterStore();
const showQuickInvoiceModal = ref(false);
const showAddClientForm = ref(false);

const showDashboardSummary = ref(true);
const showDashboardCharts = ref(true);
const showDashboardActions = ref(true);

const profit = computed(() => invoiceStore.totalRevenue - expenseStore.totalExpenses);
const TPS_RATE = 5;
const TVQ_RATE = 9.975;
const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE;
const profitAfterTaxes = computed(() => {
  const totalTaxes = (invoiceStore.totalRevenue * (TPS_RATE + TVQ_RATE)) / 100;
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
  showAddClientForm.value = false;
};

onMounted(async () => {
  await Promise.all([
    clientStore.fetchClients(),
    invoiceStore.fetchInvoices(),
    expenseStore.fetchExpenses(),
    timesheetStore.fetchTimesheets(),
  ]);
  initializeCharts();

  // Écouteurs spécifiques pour chaque composant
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

// Synchronisation des données avec les filtres
watch(
  () => [filterStore.filterBy, filterStore.client, filterStore.currency],
  async () => {
    await Promise.all([
      invoiceStore.fetchInvoices({ client_id: filterStore.client ? parseInt(filterStore.client) : undefined }),
      expenseStore.fetchExpenses({ client_id: filterStore.client ? parseInt(filterStore.client) : undefined }),
      timesheetStore.fetchTimesheets({ client_id: filterStore.client ? parseInt(filterStore.client) : undefined }),
    ]);
    initializeCharts();
  },
  { immediate: true, deep: true }
);
</script>