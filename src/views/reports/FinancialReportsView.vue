<template>
  <div class="space-y-6 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">
    <ReportHeader @reset-filters="resetFilters" />

    <ReportFilters v-model:filters="filters" :clients="clientStore.clients" :categories="expenseStore.categories"
      :loading="reportStore.loading" :has-report="!!reportStore.reportData" @export-pdf="exportPDF"
      @export-excel="exportExcel" @show-email-modal="showEmailModal = true" />

    <div v-if="reportStore.loading && !reportStore.reportData" class="text-center py-10">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-3 text-sm text-slate-500">Génération du rapport en cours...</p>
    </div>

    <div v-else-if="reportStore.reportData">
      <ReportSummary :report-data="reportStore.reportData" />
      <ReportDetails :report-data="reportStore.reportData" class="mt-6" />
    </div>

    <div v-else-if="!reportStore.loading && initialReportGenerated"
      class="text-center py-10 bg-white rounded-xl shadow-sm border border-slate-200">
      <h3 class="text-lg font-medium text-slate-800">Aucune donnée trouvée</h3>
      <p class="mt-1 text-sm text-slate-500">Aucune facture ou dépense ne correspond aux critères sélectionnés pour
        cette période.</p>
    </div>

    <EmailModal v-model:show="showEmailModal" :loading="reportStore.loading" @send-email="sendEmail"
      v-model:recipients="emailRecipients" v-model:format="emailFormat" />
    <p v-if="reportStore.error" class="mt-2 text-red-600 text-sm">
      {{ reportStore.error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from "vue";
import { useReportStore } from "../../stores/reports";
import { useClientStore } from "../../stores/clients";
import { useExpenseStore } from "../../stores/expenses";
import { debounce } from 'lodash';
import ReportHeader from "../../components/reports/ReportHeader.vue";
import ReportFilters from "../../components/reports/ReportFilters.vue";
import ReportSummary from "../../components/reports/ReportSummary.vue";
import ReportDetails from "../../components/reports/ReportDetails.vue";
import EmailModal from "../../components/reports/EmailModal.vue";
import { useToastStore } from "../../stores/toast";

const toastStore = useToastStore();
const reportStore = useReportStore();
const clientStore = useClientStore();
const expenseStore = useExpenseStore();

const filters = reactive({
  start_date: "",
  end_date: "",
  client_id: "",
  category: "",
});

const showEmailModal = ref(false);
const emailRecipients = ref("");
const emailFormat = ref<"pdf" | "excel">("pdf");
const initialReportGenerated = ref(false);

const resetFilters = () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  filters.start_date = startOfMonth.toISOString().split("T")[0];
  filters.end_date = now.toISOString().split("T")[0];
  filters.client_id = "";
  filters.category = "";
  reportStore.clearReportData();
};

const generateReport = async () => {
  if (!filters.start_date || !filters.end_date) {
    reportStore.error = "Veuillez sélectionner une date de début et de fin.";
    return;
  }
  reportStore.error = "";
  await reportStore.generateReport({
    ...filters,
    client_id: filters.client_id ? parseInt(filters.client_id) : undefined,
  });
  initialReportGenerated.value = true;
};

// --- LOGIQUE RÉACTIVE ---
const debouncedGenerateReport = debounce(generateReport, 500);

watch(filters, (newFilters) => {
  if (newFilters.start_date && newFilters.end_date) {
    debouncedGenerateReport();
  }
}, { deep: true });

const exportPDF = async () => {
  await reportStore.exportReportPDF({
    ...filters,
    client_id: filters.client_id ? parseInt(filters.client_id) : undefined,
  });
};

const exportExcel = async () => {
  await reportStore.exportReportExcel({
    ...filters,
    client_id: filters.client_id ? parseInt(filters.client_id) : undefined,
  });
};

const sendEmail = async () => {
  const recipients = emailRecipients.value.split(",").map((email) => email.trim()).filter((email) => email);
  if (recipients.length === 0) {
    reportStore.error = "Veuillez saisir au moins un destinataire.";
    return;
  }
  reportStore.error = "";
  const result = await reportStore.sendReportByEmail(
    {
      ...filters,
      client_id: filters.client_id ? parseInt(filters.client_id) : undefined,
    },
    recipients,
    emailFormat.value
  );
  if (result) {
    showEmailModal.value = false;
    emailRecipients.value = "";
    toastStore.showToast("Rapport envoyé avec succès !", "success");
  }
};

onMounted(async () => {
  try {
    await Promise.all([
      clientStore.fetchClients(),
      expenseStore.fetchExpenses(),
    ]);
    resetFilters();
  } catch (error) {
    reportStore.error = "Erreur lors du chargement des données initiales.";
    console.error(error);
  }
});
</script>
