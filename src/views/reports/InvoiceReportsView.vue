<template>
  <div class="space-y-6 p-6 bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="flex items-center justify-between flex-col md:flex-row gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Rapport Factures</h1>
        <p class="text-gray-600">
          Analyse détaillée et personnalisée de vos factures
        </p>
      </div>
      <div class="flex space-x-2">
        <button
          @click="exportPDF"
          class="btn-primary px-4 py-2"
          :disabled="loading"
        >
          <span v-if="loading" class="flex items-center"
            ><span
              class="animate-spin h-4 w-4 mr-2 border-b-2 border-white rounded-full"
            ></span
            >Exportation...</span
          >
          <span v-else>Exporter en PDF</span>
        </button>
        <button
          @click="exportExcel"
          class="btn-secondary px-4 py-2"
          :disabled="loading"
        >
          <span v-if="loading" class="flex items-center"
            ><span
              class="animate-spin h-4 w-4 mr-2 border-b-2 border-gray-700 rounded-full"
            ></span
            >Exportation...</span
          >
          <span v-else>Exporter en Excel</span>
        </button>
        <button
          @click="showEmailModal = true"
          class="btn-info px-4 py-2"
          :disabled="loading"
        >
          Envoyer par email
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="card-header flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">Filtres</h3>
        <button
          @click="resetFilters"
          class="text-sm text-primary-600 hover:text-primary-800"
        >
          Réinitialiser
        </button>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="form-label">Date de début</label>
            <input
              v-model="filters.start_date"
              type="date"
              class="form-input"
              :class="{ 'border-red-500': !isDateValid }"
              @change="validateAndFetch"
            />
          </div>
          <div>
            <label class="form-label">Date de fin</label>
            <input
              v-model="filters.end_date"
              type="date"
              class="form-input"
              :class="{ 'border-red-500': !isDateValid }"
              @change="validateAndFetch"
            />
          </div>
          <div>
            <label class="form-label">Client</label>
            <Select2
              v-model="filters.client_id"
              :options="clients"
              placeholder="Sélectionnez un client"
              @change="validateAndFetch"
            />
          </div>
        </div>
        <p v-if="!isDateValid" class="mt-2 text-sm text-red-600">
          La date de fin doit être postérieure à la date de début.
        </p>
      </div>
    </div>

    <!-- Invoice Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card bg-blue-50 hover:bg-blue-100 transition-colors">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">
              {{ report.total_invoices }}
            </div>
            <div class="text-sm text-gray-600">Total factures</div>
          </div>
        </div>
      </div>
      <div class="card bg-green-50 hover:bg-green-100 transition-colors">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">
              {{ report.paid_invoices }}
            </div>
            <div class="text-sm text-gray-600">Factures payées</div>
          </div>
        </div>
      </div>
      <div class="card bg-yellow-50 hover:bg-yellow-100 transition-colors">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-yellow-600">
              {{ report.pending_invoices }}
            </div>
            <div class="text-sm text-gray-600">En attente</div>
          </div>
        </div>
      </div>
      <div class="card bg-red-50 hover:bg-red-100 transition-colors">
        <div class="card-body">
          <div class="text-center">
            <div class="text-2xl font-bold text-red-600">
              {{ report.overdue_invoices }}
            </div>
            <div class="text-sm text-gray-600">En retard</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Invoice Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Liste des factures</h3>
      </div>
      <div class="card-body">
        <div v-if="loading" class="flex items-center justify-center py-8">
          <div
            class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
          ></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
        <div
          v-else-if="error"
          class="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <p class="text-sm text-red-600">{{ error }}</p>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Numéro
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Client
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Date
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Montant
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Statut
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="invoice in report.invoices"
                :key="invoice.id"
                class="hover:bg-gray-50 transition-colors"
              >
                <td class="px-6 py-4 whitespace-nowrap">{{ invoice.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {{ invoice.client?.name || "N/A" }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {{ invoice.issue_date }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {{ Number(invoice.total_ttc).toFixed(2) }} CAD
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                    :class="{
                      'bg-blue-100 text-blue-600': invoice.status === 'draft',
                      'bg-green-100 text-green-800': invoice.status === 'paid',
                      'bg-yellow-100 text-yellow-800':
                        invoice.status === 'sent',
                      'bg-red-100 text-red-800': invoice.status === 'overdue',
                    }"
                    v-text="translatedStatus(invoice.status)"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Email Modal -->
    <div
      v-if="showEmailModal"
      class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          Envoyer le rapport par email
        </h3>
        <div class="space-y-4">
          <div>
            <label class="form-label"
              >Destinataires (séparés par des virgules)</label
            >
            <input
              v-model="emailRecipients"
              type="text"
              class="form-input"
              placeholder="exemple@domaine.com"
            />
            <p v-if="emailError" class="mt-1 text-sm text-red-600">
              {{ emailError }}
            </p>
          </div>
          <div>
            <label class="form-label">Format</label>
            <select v-model="emailFormat" class="form-input">
              <option value="pdf">PDF</option>
              <option value="excel">Excel</option>
            </select>
          </div>
          <div class="flex justify-end space-x-2">
            <button
              @click="showEmailModal = false"
              class="btn-secondary px-4 py-2"
            >
              Annuler
            </button>
            <button
              @click="sendEmail"
              class="btn-primary px-4 py-2"
              :disabled="loading"
            >
              <span v-if="loading">Envoi...</span>
              <span v-else>Envoyer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import Select2 from "../../components/ui/Select2.vue";
import { useInvoiceStore } from "../../stores/invoices";
import { useToastStore } from "../../stores/toast";
import { api } from "../../services/api";

// Interfaces
interface Client {
  id: number;
  name: string;
  email: string;
}

interface Invoice {
  user_id: number;
  total_ttc: number | string;
  id: number;
  invoice_number: string;
  invoice_date: string;
  client_id: number;
  client?: Client;
  issue_date: string;
  due_date: string;
  status: "draft" | "sent" | "paid" | "overdue";
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  notes?: string;
  lines: {
    id?: number;
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
  }[];
  created_at: string;
  updated_at: string;
}

interface Report {
  total_invoices: number;
  paid_invoices: number;
  pending_invoices: number;
  overdue_invoices: number;
  invoices: Invoice[];
}

interface SelectOption {
  label: string;
  value: string | number;
}

const invoiceStore = useInvoiceStore();
const toastStore = useToastStore();

const loading = ref(false);
const error = ref("");
const report = ref<Report>({
  total_invoices: 0,
  paid_invoices: 0,
  pending_invoices: 0,
  overdue_invoices: 0,
  invoices: [],
});
const filters = ref({
  start_date: "",
  end_date: "",
  client_id: "" as string | number,
});
const clients = ref<SelectOption[]>([{ label: "Tous les clients", value: "" }]);
const showEmailModal = ref(false);
const emailRecipients = ref("");
const emailFormat = ref<"pdf" | "excel">("pdf");
const emailError = ref("");

const translatedStatus = (status: string) => {
  switch (status) {
    case "draft":
      return "Brouillon";
    case "sent":
      return "Envoyé";
    case "paid":
      return "Payé";
    case "overdue":
      return "En retard";
    case "cancelled":
      return "Annulé";
    case "voided":
      return "Annulé";
    case "refunded":
      return "Remboursé";
    case "partially_refunded":
      return "Partiellement remboursé";
    default:
      return status;
  }
};

const isDateValid = computed(() => {
  if (!filters.value.start_date || !filters.value.end_date) return true;
  return new Date(filters.value.end_date) >= new Date(filters.value.start_date);
});

const fetchReport = async () => {
  if (!isDateValid.value) {
    error.value = "La date de fin doit être postérieure à la date de début.";
    return;
  }
  loading.value = true;
  error.value = "";
  try {
    await invoiceStore.generateReport({
      start_date: filters.value.start_date,
      end_date: filters.value.end_date,
      client_id:
        filters.value.client_id === ""
          ? undefined
          : parseInt(filters.value.client_id as string),
    });
    if (invoiceStore.reportData) {
      report.value = invoiceStore.reportData;
    }
  } catch (err: any) {
    error.value =
      err.response?.data?.message || "Erreur lors du chargement du rapport.";
    toastStore.showToast(error.value, "error");
  } finally {
    loading.value = false;
  }
};

const exportPDF = async () => {
  loading.value = true;
  try {
    await invoiceStore.exportReportPDF({
      start_date: filters.value.start_date,
      end_date: filters.value.end_date,
      client_id:
        filters.value.client_id === ""
          ? undefined
          : parseInt(filters.value.client_id as string),
    });
    toastStore.showToast("Exportation en PDF réussie!", "success");
  } catch (err: any) {
    toastStore.showToast("Erreur lors de l'exportation en PDF.", "error");
  } finally {
    loading.value = false;
  }
};

const exportExcel = async () => {
  loading.value = true;
  try {
    await invoiceStore.exportReportExcel({
      start_date: filters.value.start_date,
      end_date: filters.value.end_date,
      client_id:
        filters.value.client_id === ""
          ? undefined
          : parseInt(filters.value.client_id as string),
    });
    toastStore.showToast("Exportation en Excel réussie!", "success");
  } catch (err: any) {
    toastStore.showToast("Erreur lors de l'exportation en Excel.", "error");
  } finally {
    loading.value = false;
  }
};

const sendEmail = async () => {
  const recipients = emailRecipients.value
    .split(",")
    .map((email) => email.trim())
    .filter((email) => email);
  if (recipients.length === 0) {
    emailError.value = "Veuillez saisir au moins un destinataire.";
    return;
  }
  emailError.value = "";
  loading.value = true;
  try {
    const result = await invoiceStore.sendReportByEmail(
      {
        start_date: filters.value.start_date,
        end_date: filters.value.end_date,
        client_id:
          filters.value.client_id === ""
            ? undefined
            : parseInt(filters.value.client_id as string),
      },
      recipients,
      emailFormat.value
    );
    if (result) {
      showEmailModal.value = false;
      emailRecipients.value = "";
      toastStore.showToast("Rapport envoyé avec succès!", "success");
    }
  } catch (err: any) {
    toastStore.showToast("Erreur lors de l'envoi de l'email.", "error");
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.value = { start_date: "", end_date: "", client_id: "" };
  fetchReport();
};

const fetchClients = async () => {
  try {
    const response = await api.get("/clients");
    // Vérifiez si response.data est un tableau ou un objet avec un champ 'data'
    if (Array.isArray(response.data)) {
      clients.value = [
        { label: "Tous les clients", value: "" },
        ...response.data.map((c: any) => ({ label: c.name, value: c.id })),
      ];
    } else if (response.data && Array.isArray(response.data.data)) {
      clients.value = [
        { label: "Tous les clients", value: "" },
        ...response.data.data.map((c: any) => ({ label: c.name, value: c.id })),
      ];
    } else {
      console.warn("Structure de réponse inattendue:", response.data);
      clients.value = [{ label: "Tous les clients", value: "" }];
    }
  } catch (err) {
    console.error("Erreur lors du chargement des clients:", err);
  }
};

const validateAndFetch = () => {
  if (isDateValid.value) fetchReport();
};

onMounted(async () => {
  await fetchClients();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  filters.value.start_date = startOfMonth.toISOString().split("T")[0];
  filters.value.end_date = now.toISOString().split("T")[0];
  await fetchReport();
});

watch(
  () => filters.value,
  () => {
    validateAndFetch();
  },
  { deep: true }
);
</script>

<style scoped>
.card {
  @apply bg-white shadow rounded-lg p-6;
}
.card-header {
  @apply border-b pb-4 mb-4;
}
.form-label {
  @apply block text-sm font-medium text-gray-700 mb-1;
}
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500;
}
.btn-primary {
  @apply px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400;
}
.btn-secondary {
  @apply px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:bg-gray-100;
}
.btn-info {
  @apply px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:bg-teal-400;
}
</style>
