<template>
  <div class="space-y-4 py-2">
    <!-- <div v-if="showDashboardQuickActions">
      <DashboardQuickActions
        :total-hours-this-week="timesheetStore.totalHoursThisWeek"
        @show-quick-invoice="showQuickInvoiceModal = true"
      />
    </div>
    <button
      v-if="!showDashboardQuickActions"
      @click="showDashboardQuickActions = true"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher les actions rapides"
    >
      <i class="fas fa-plus text-white"></i>
    </button> -->
    <div v-if="showDashboardStats">
      <DashboardStats
        :clients-count="clientStore.clientsCount"
        :invoices-count="invoiceStore.invoicesCount"
        :total-revenue="invoiceStore.totalRevenue"
        :total-expenses="expenseStore.totalExpenses"
        :format-currency="formatCurrency"
      />
    </div>
    <button
      v-if="!showDashboardStats"
      @click="showDashboardStats = true"
      class="mt-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 flex items-center justify-center w-8 h-8"
      title="Afficher les statistiques"
    >
      <i class="fas fa-chart-pie text-white"></i>
    </button>
    <div v-if="showDashboardSummary">
      <DashboardSummary
        :total-hours-this-week="timesheetStore.totalHoursThisWeek"
        :total-billable-hours-this-week="
          timesheetStore.totalBillableHoursThisWeek
        "
        :total-amount-this-week="timesheetStore.totalAmountThisWeek"
        :total-revenue="invoiceStore.totalRevenue"
        :total-expenses="expenseStore.totalExpenses"
        :profit="profit"
        :profit-after-taxes="profitAfterTaxes"
        :total-taxes="totalTaxes"
        :total-revenue-without-tax="totalRevenueWithoutTax"
        :TOTAL_TAX_RATE="TOTAL_TAX_RATE"
        :format-currency="formatCurrency"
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
      <DashboardCharts :initialize-charts="initializeCharts" />
    </div>
    <button
      v-if="!showDashboardCharts"
      @click="
        showDashboardCharts = true;
        initializeCharts();
      "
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
import { useClientStore } from "../stores/clients";
import { useInvoiceStore } from "../stores/invoices";
import { useExpenseStore } from "../stores/expenses";
import { useTimesheetStore } from "../stores/timesheets";
/* import DashboardQuickActions from "../components/dashboard/DashboardQuickActions.vue"; */
import DashboardStats from "../components/dashboard/DashboardStats.vue";
import DashboardSummary from "../components/dashboard/DashboardSummary.vue";
import DashboardCharts from "../components/dashboard/DashboardCharts.vue";
import DashboardQuickInvoiceModal from "../components/dashboard/DashboardQuickInvoiceModal.vue";
import { useToastStore } from "../stores/toast";
const toastStore = useToastStore();

const clientStore = useClientStore();
const invoiceStore = useInvoiceStore();
const expenseStore = useExpenseStore();
const timesheetStore = useTimesheetStore();
const showQuickInvoiceModal = ref(false);
const showAddClientForm = ref(false);

const showDashboardSummary = ref(true);
const showDashboardQuickActions = ref(true);
const showDashboardStats = ref(true);
const showDashboardCharts = ref(true);

const profit = computed(
  () => invoiceStore.totalRevenue - expenseStore.totalExpenses
);
const TPS_RATE = 5;
const TVQ_RATE = 9.975;
const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE;
const profitAfterTaxes = computed(() => {
  const totalTaxes = (invoiceStore.totalRevenue * (TPS_RATE + TVQ_RATE)) / 100;
  return profit.value - totalTaxes;
});
const totalTaxes = computed(
  () => (invoiceStore.totalRevenue * TOTAL_TAX_RATE) / 100
);
const totalRevenueWithoutTax = computed(
  () => invoiceStore.totalRevenueWithoutTax
);
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("fr-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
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
  window.addEventListener("allCardsCollapsed-quickActions", () => {
    showDashboardQuickActions.value = false;
  });
  window.addEventListener("someCardsVisible-quickActions", () => {
    showDashboardQuickActions.value = true;
  });
  window.addEventListener("allCardsCollapsed-stats", () => {
    showDashboardStats.value = false;
  });
  window.addEventListener("someCardsVisible-stats", () => {
    showDashboardStats.value = true;
  });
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
