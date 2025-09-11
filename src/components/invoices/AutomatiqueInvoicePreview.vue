
<template>
  <div class="max-w-5xl mx-auto bg-white print:shadow-lg">
    <!-- En-tête de la facture -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg print:bg-blue-800">
      <div class="mb-1 justify-items-center text-center" role="banner">
        <div class="text-center">
          <h2 class="text-xl font-bold mb-1" aria-label="Informations de l'entreprise">{{ company.name || 'PL Facturation' }}</h2>
          <p><strong>Nom, Prénom :</strong> {{ userFullName }}</p>
          <p v-if="company.address"><strong>Adresse :</strong> {{ company.address }}</p>
          <p v-if="company.qst_number"><strong>QST Number :</strong> {{ company.qst_number }}</p>
          <p v-if="company.gst_number"><strong>GST Number :</strong> {{ company.gst_number }}</p>
        </div>
      </div>
    </div>

    <div class="p-6" role="main">
      <!-- Informations Client et Fournisseur -->
      <div class="grid md:grid-cols-2 gap-6 mb-6">
        <!-- Facturé à -->
        <div class="bg-gray-50 p-4 rounded-lg" role="region" aria-label="Informations du client">
          <h3 class="text-lg font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Facturé à</h3>
          <div class="space-y-2 text-gray-700">
            <div class="flex"><span class="font-medium text-gray-600 w-20">Client :</span> <span>{{ invoice.client?.name || 'Nom du client' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Adresse :</span> <span>{{ invoice.client?.address || 'Adresse client' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Ville :</span> <span>{{ invoice.client?.city || 'Ville' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Téléphone :</span> <span>{{ invoice.client?.phone || 'Téléphone' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Email :</span> <span class="text-blue-600">{{ invoice.client?.email || 'email@client.com' }}</span></div>
          </div>
        </div>

        <!-- Générée par -->
        <div class="bg-blue-50 p-4 rounded-lg" role="region" aria-label="Informations de l'émetteur">
          <h3 class="text-lg font-semibold text-gray-800 mb-3 border-b border-blue-200 pb-2">Générée par</h3>
          <div class="space-y-2 text-gray-700">
            <div class="flex"><span class="font-medium text-gray-600 w-20">Entreprise :</span> <span class="font-semibold ml-3">{{ company.name || 'PL Facturation' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Adresse :</span> <span class="ml-3">{{ company.address || '123 Rue Exemple, Ville' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Province :</span> <span class="ml-3">{{ invoice.client?.province || 'Province de travail' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Email :</span> <span class="text-blue-600 ml-3">{{ company.email || 'contact@plfacturation.com' }}</span></div>
            <div class="flex"><span class="font-medium text-gray-600 w-20">Téléphone :</span> <span class="ml-3">{{ company.phone || '+1 123-456-7890' }}</span></div>
          </div>
        </div>
      </div>

      <!-- Période de facturation -->
      <div class="bg-yellow-50 border-l-4 border-blue-400 p-4 mb-6" role="region" aria-label="Période de facturation">
        <h3 class="text-lg font-semibold text-gray-800 mb-2">Periode :</h3>
        <div class="flex justify-between">
          <span class="font-medium text-gray-700 text-start"><strong>From :</strong> {{ formatDate(invoice.period_start) || '01-Jan-25' }}</span>
          <span class="font-medium text-gray-700 text-end"><strong>To :</strong> {{ formatDate(invoice.period_end) || '31-Jan-25' }}</span>
        </div>
      </div>

      <!-- Tableau des services -->
      <div class="mb-6" role="region" aria-label="Détail des services">
        <div class="overflow-x-auto shadow-lg rounded-lg">
          <table class="w-full border-collapse bg-white">
            <thead class="bg-gray-50">
              <tr>
                <th class="py-2 px-4 text-left font-semibold text-gray-700 border border-gray-200">Date From</th>
                <th class="py-2 px-4 text-left font-semibold text-gray-700 border border-gray-200"></th>
                <th class="py-2 px-4 text-left font-semibold text-gray-700 border border-gray-200">Date To</th>
                <th class="py-2 px-4 text-left font-semibold text-gray-700 border border-gray-200"></th>
                <th class="py-2 px-4 text-center font-semibold text-gray-700 border border-gray-200">Hours</th>
                <th class="py-2 px-4 text-right font-semibold text-gray-700 border border-gray-200">Rate</th>
                <th class="py-2 px-4 text-right font-semibold text-gray-700 border border-gray-200">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!weeklyEntries.length">
                <td colspan="5" class="border border-gray-300 px-4 py-4 text-center text-gray-500">
                  <div class="flex flex-col items-center">
                    <svg class="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <p>Aucune feuille de temps disponible</p>
                  </div>
                </td>
              </tr>
              <tr v-for="(week, i) in weeklyEntries" :key="i" class="hover:bg-blue-50 transition-colors">
                <td class="border border-gray-300 px-4 py-2 font-medium text-gray-800">
                  {{ formatDate(week.start) }}
                </td>
                <td></td>
                <td class="border border-gray-300 px-4 py-2 font-medium text-gray-800">
                  {{ formatDate(week.end) }}
                </td>
                <td></td>
                <td class="border border-gray-300 px-4 py-2 text-center font-semibold text-black-600">
                  {{ week.totalHours.toFixed(2) }}h
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right text-gray-700">
                  {{ formatCurrency(invoice.client?.hourly_rate) }}
                </td>
                <td class="border border-gray-300 px-4 py-2 text-right font-semibold text-gray-800">
                  {{ formatCurrency(week.totalAmount) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Totaux -->
      <div class="bg-gray-50 rounded-lg p-6" role="region" aria-label="Totaux de la facture">
        <div class="max-w-md ml-auto space-y-3">
          <div class="flex justify-between items-center py-2">
            <span class="text-gray-700 font-medium">Total heures :</span>
            <span class="font-semibold text-black-600">{{ totalHours.toFixed(2) }}h</span>
          </div>
          <hr class="border-gray-300">
          <div class="flex justify-between items-center py-2">
            <span class="text-gray-700 font-medium">Sous-total (HT) :</span>
            <span class="font-semibold text-black-600">{{ formatCurrency(invoice.total_ht) }}</span>
          </div>
          <div class="flex justify-between items-center py-1 text-sm">
            <span class="text-gray-600">TPS (5.00%) :</span>
            <span class="text-gray-700 text-black-600">{{ formatCurrency(Number(invoice.total_ht) * 0.05) }}</span>
          </div>
          <div class="flex justify-between items-center py-1 text-sm">
            <span class="text-gray-600">TVQ (9.975%) :</span>
            <span class="text-gray-700 text-black-600">{{ formatCurrency(Number(invoice.total_ht) * 0.09975) }}</span>
          </div>
          <hr class="border-gray-400">
          <div class="flex justify-between items-center py-3 bg-black-100 px-4 rounded-lg">
            <span class="text-lg font-bold text-gray-800">Total TTC :</span>
            <span class="text-xl font-bold text-black-700">{{ formatCurrency(invoice.total_ttc) }}</span>
          </div>
        </div>
      </div>

      <!-- Statut et génération -->
      <div class="mt-4 text-sm text-gray-500 text-right" role="contentinfo">
        <p>Facture générée le {{ formatDate(invoice.issue_date || new Date().toISOString()) }} par {{ userFullName || 'PL Facturation' }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed, ref, onMounted } from "vue";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { useFetch } from "@vueuse/core";

interface TimesheetEntry {
  id: number;
  timesheet_id: number;
  client_id: number;
  date: string;
  hours: string | number;
  hourly_rate: string | number;
  total: number;
  description: string;
  is_billable: boolean;
}

interface Timesheet {
  id: number;
  invoice_id: number;
  client_id: number;
  user_id: number;
  date: string;
  week_start: string;
  week_end: string;
  hours: string | number;
  total_amount: number;
  status: string;
  is_billable: boolean;
  description: string;
  entries: TimesheetEntry[];
}

interface InvoiceLine {
  id?: number;
  description: string;
  quantity: number;
  unit_price: string | number;
  date_from?: string;
  date_to?: string;
  hours?: string | number;
  rate?: string | number;
  total_amount?: number;
  total: number;
}

interface ClientInfo {
  name?: string;
  address?: string;
  phone?: string;
  hourly_rate?: number;
  attention?: string;
  email?: string;
  city?: string;
  province?: string;
}

interface User {
  first_name?: string;
  last_name?: string;
}

interface CompanyInfo {
  name?: string;
  address?: string;
  qst_number?: string;
  gst_number?: string;
  email?: string;
  phone?: string;
}

interface InvoiceData {
  invoice_number?: string;
  total_ttc: number | string;
  total_ht: number | string;
  period_start?: string;
  period_end?: string;
  issue_date?: string;
  due_date?: string;
  client?: ClientInfo;
  status?: string;
  notes?: string;
  lines?: InvoiceLine[];
  user?: User;
  timesheets?: Timesheet[];
}

const props = defineProps<{
  invoice: InvoiceData;
}>();

// État local pour les données de l'entreprise
const company = ref<CompanyInfo>({
  name: "PL Facturation",
  address: "123 Rue Exemple, Ville",
  email: "contact@plfacturation.com",
  phone: "+1 123-456-7890",
});
const loading = ref(false);
const error = ref<string | null>(null);

// Récupération dynamique des données de l'entreprise
onMounted(async () => {
  loading.value = true;
  try {
    const { data, error: fetchError } = await useFetch("/api/company", {
      method: "GET",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).json();
    if (data.value) {
      company.value = data.value as CompanyInfo;
    }
    if (fetchError.value) {
      error.value = "Erreur lors du chargement des informations de l'entreprise";
    }
  } catch (e) {
    error.value = "Erreur inattendue lors du chargement";
  } finally {
    loading.value = false;
  }
});

// Calcul du nom complet de l'utilisateur
const userFullName = computed(() => {
  return `${props.invoice.user?.first_name || ""} ${props.invoice.user?.last_name || ""}`.trim() || "Utilisateur inconnu";
});

// Formatage des dates
const formatDate = (date?: string) => {
  return date ? format(parseISO(date), "dd-MMM-yy", { locale: fr }) : "N/A";
};

// Formatage des montants
const formatCurrency = (amount?: number | string) => {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return num !== undefined && !isNaN(num)
    ? new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(num)
    : "0,00 CAD";
};

// Regroupement des timesheets
const weeklyEntries = computed(() => {
  if (!props.invoice.timesheets?.length) return [];

  return props.invoice.timesheets.map((timesheet) => ({
    start: timesheet.week_start,
    end: timesheet.week_end,
    totalHours: parseFloat(timesheet.hours as string),
    totalAmount: timesheet.total_amount,
  }));
});

// Total des heures
const totalHours = computed(() => {
  return weeklyEntries.value.reduce((sum, week) => sum + week.totalHours, 0);
});
</script>

<style scoped>
.transition-colors {
  transition: background-color 0.2s ease-in-out;
}

tbody tr:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

table {
  border-collapse: separate;
  border-spacing: 0;
}

table td:first-child,
table th:first-child {
  border-left: 1px solid #d1d5db;
}

table td:last-child,
table th:last-child {
  border-right: 1px solid #d1d5db;
}

table thead th {
  border-top: 1px solid #d1d5db;
}

table tbody tr:last-child td {
  border-bottom: 1px solid #d1d5db;
}

@media print {
  .bg-gradient-to-r {
    background: #1d4ed8 !important;
    color: white !important;
  }

  .shadow-lg,
  .shadow-md {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
  }
}
</style>