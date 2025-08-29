<template>
  <div class="card max-w-4xl mx-auto mt-6">
    <div class="card-body">
      <div class="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
        <!-- Invoice Header -->
        <div
          class="flex justify-between items-start mb-6 border-b-2 border-blue-700 pb-4"
        >
          <div>
            <h2 class="text-3xl font-bold text-blue-600">PL</h2>
            <p class="text-gray-500 text-sm">Plateforme de facturation</p>
          </div>
          <div class="text-right">
            <h3 class="text-xl font-semibold text-gray-800">FACTURE</h3>
            <p class="text-gray-600">
              <strong>N° :</strong> {{ invoice.invoice_number || "janu-25" }}
            </p>
            <p class="text-gray-600">
              <strong>Date :</strong>
              {{ formatDate(invoice.issue_date) || "31-Jan-25" }}
            </p>
            <p v-if="!invoice.lines?.length" class="text-red-500 text-sm">
              Aucune ligne de facture disponible.
            </p>
          </div>
        </div>
        <!-- Client and Seller Information -->
        <div
          class="flex justify-between items-start border-b-2 border-gray-200 pb-4 mb-6 space-y-2"
        >
          <div>
            <h4 class="text-lg font-semibold text-gray-800">Facturé à :</h4>
            <div class="text-gray-700 space-y-1">
              <p>
                <span class="font-bold text-gray-600">Client :</span>
                {{ invoice.client?.name || "Client" }}
              </p>
              <p>
                <span class="font-bold text-gray-600">Adresse :</span>
                {{ invoice.client?.address || "Address" }}
              </p>
              <p>
                <span class="font-bold text-gray-600">Téléphone :</span>
                {{ invoice.client?.phone || "Phone" }}
              </p>
              <p>
                <span class="font-bold text-gray-600">À l’attention de :</span>
                {{ invoice.client?.attention || "Accounts Payable" }}
              </p>
              <p>
                <span class="font-bold text-gray-600"
                  >Envoyer par email à :</span
                >
                {{ invoice.client?.email || "client email" }}
              </p>
            </div>
          </div>
          <div>
            <h4 class="text-lg font-semibold text-gray-800">Générée par :</h4>
            <div class="text-gray-700 space-y-1">
              <p>
                <span class="font-bold text-gray-600">Province :</span>
                {{ invoice.client?.city || "Province of Work" }}
              </p>
              <p><strong>Entreprise :</strong> PL Facturation</p>
              <p><strong>Adresse :</strong> 123 Rue Exemple, Ville, Province</p>
              <p><strong>Email :</strong> contact@plfacturation.com</p>
              <p><strong>Téléphone :</strong> +1 123-456-7890</p>
            </div>
          </div>
        </div>
        <!-- Period -->
        <div class="mb-6">
          <h4 class="text-lg font-semibold text-gray-800">Période :</h4>
          <div class="text-gray-700 space-x-2">
            <span>Du :</span>
            <span class="font-medium">{{
              formatDate(invoice.period_start) || "1-Jan-25"
            }}</span>
            <span>Au :</span>
            <span class="font-medium">{{
              formatDate(invoice.period_end) || "31-Jan-25"
            }}</span>
          </div>
        </div>
        <!-- Invoice Lines (Weekly Breakdown) -->
        <div class="mb-6 overflow-x-auto">
          <table class="w-full border-collapse" v-if="weeklyEntries.length">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="py-2 px-4 text-left font-semibold text-gray-700 border border-gray-200"
                >
                  Date From
                </th>
                <th
                  class="py-2 px-4 text-left font-semibold text-gray-700 border border-gray-200"
                >
                  Date To
                </th>
                <th
                  class="py-2 px-4 text-center font-semibold text-gray-700 border border-gray-200"
                >
                  Hours
                </th>
                <th
                  class="py-2 px-4 text-right font-semibold text-gray-700 border border-gray-200"
                >
                  Rate ($)
                </th>
                <th
                  class="py-2 px-4 text-right font-semibold text-gray-700 border border-gray-200"
                >
                  Total ($)
                </th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(week, index) in weeklyEntries" :key="index">
                <tr class="border-b border-gray-200">
                  <td
                    class="py-2 px-4 text-gray-800"
                    :rowspan="week.lines.length + 1"
                  >
                    {{ formatDate(week.start.toISOString()) }}
                  </td>
                  <td
                    class="py-2 px-4 text-gray-800"
                    :rowspan="week.lines.length + 1"
                  >
                    {{ formatDate(week.end.toISOString()) }}
                  </td>
                </tr>
                <tr
                  v-for="entry in week.lines"
                  :key="entry.id"
                  class="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <td class="py-2 px-4 text-center text-gray-800">
                    {{ entry.hours || 0 }}
                  </td>
                  <td class="py-2 px-4 text-right text-gray-800">
                    {{ formatCurrency(invoice.client?.hourly_rate) }}
                  </td>
                  <td class="py-2 px-4 text-right text-gray-800">
                    {{ formatCurrency(entry.total_amount) }}
                  </td>
                </tr>
              </template>
            </tbody>
            <tfoot v-if="weeklyEntries.length">
              <tr class="border-t border-blue-700">
                <td colspan="2"></td>
                <td></td>
                <td></td>
              </tr>
              <tr>
                <td
                  colspan="3"
                  class="py-2 px-4 text-right font-semibold text-gray-700"
                >
                  Subtotal (HT)
                </td>
                <td></td>
                <td class="py-2 px-4 text-right font-semibold text-gray-700">
                  {{ formatCurrency(invoice.total_ht) }}
                </td>
              </tr>
              <tr>
                <td
                  colspan="3"
                  class="py-2 px-4 text-right font-semibold text-gray-700"
                >
                  TPS (5%)
                </td>
                <td class="py-2 px-4 text-right font-semibold text-gray-700">
                  5,00%
                </td>
                <td class="py-2 px-4 text-right font-semibold text-gray-700">
                  {{ formatCurrency(invoice.total_ht * 0.05) }}
                </td>
              </tr>
              <tr>
                <td
                  colspan="3"
                  class="py-2 px-4 text-right font-semibold text-gray-700"
                >
                  TVQ (9.975%)
                </td>
                <td class="py-2 px-4 text-right font-semibold text-gray-700">
                  9,975%
                </td>
                <td class="py-2 px-4 text-right font-semibold text-gray-700">
                  {{ formatCurrency(invoice.total_ht * 0.09975) }}
                </td>
              </tr>
              <tr>
                <td
                  colspan="3"
                  class="py-2 px-4 text-right font-semibold text-gray-700"
                >
                  Total TTC
                </td>
                <td></td>
                <td class="py-2 px-4 text-right font-semibold text-gray-900">
                  {{ formatCurrency(invoice.total_ttc) }}
                </td>
              </tr>
            </tfoot>
          </table>
          <p v-else class="text-red-500 text-sm">
            Aucune ligne de facture à afficher.
          </p>
        </div>
        <!-- Footer -->
        <div
          class="border-t border-gray-200 pt-4 text-center text-gray-500 text-sm"
        >
          Facture générée le {{ formatDate("2025-08-18") }} par Accelerate
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from "vue";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { TimesheetEntry } from "../../stores/invoices";
import { Client, User } from "../../types";

// Définir les props avec un typage explicite
const props = defineProps<{
  invoice: {
    invoice_number?: string;
    total_ttc: number;
    total_ht: number;
    period_start?: string;
    period_end?: string;
    issue_date?: string;
    client?: {
      name?: string;
      address?: string;
      phone?: string;
      hourly_rate?: number;
      attention?: string;
      email?: string;
      city?: string;
    };
    status?: string;
    notes?: string;
    timesheet_id?: number;
    timesheet?: { entries: TimesheetEntry[] };
    user_id?: number;
    user?: User;
    client_id?: number;
    totalHours?: number;
    totalAmount?: number;
    lines?: {
      id?: number;
      description: string;
      quantity: number;
      unit_price: number;
      date_from?: string;
      date_to?: string;
      hours?: string | number;
      rate?: string | number;
      total_amount?: number;
      total: number;
    }[];
  };
}>();

// Extraire invoice à partir des props
const { invoice } = props;

console.log(invoice);

const formatDate = (date?: string) => {
  return date ? format(parseISO(date), "dd-MMM-yy", { locale: fr }) : "N/A";
};

const formatCurrency = (amount?: number) => {
  return amount
    ? new Intl.NumberFormat("fr-CA", {
        style: "currency",
        currency: "CAD",
      }).format(amount)
    : "0.00 CAD";
};

// Regroupement des lignes par semaine
const weeklyEntries = computed(() => {
  if (!invoice.lines?.length) return [];
  const weeks: {
    start: Date;
    end: Date;
    lines: (Omit<
      NonNullable<typeof invoice.lines>[0],
      "date_from" | "date_to"
    > & {
      date_from: Date;
      date_to: Date;
    })[];
    totalHours: number;
    totalAmount: number;
    client?: Client;
  }[] = [];
  const lines = invoice.lines.map((line) => ({
    ...line,
    date_from: parseISO(line.date_from || ""),
    date_to: parseISO(line.date_to || ""),
  }));

  let currentWeekStart = parseISO(invoice.period_start || "2025-01-01");
  const endDate = parseISO(invoice.period_end || "2025-01-31");
  while (currentWeekStart <= endDate) {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    if (weekEnd > endDate) weekEnd.setDate(endDate.getDate());

    const weekLines = lines.filter(
      (line) =>
        line.date_from <= weekEnd &&
        (line.date_to >= currentWeekStart || !line.date_to)
    );
    if (weekLines.length) {
      weeks.push({
        start: new Date(currentWeekStart),
        end: new Date(weekEnd),
        lines: weekLines,
        totalHours: weekLines.reduce(
          (sum, line) => sum + (line.quantity || 0),
          0
        ),
        totalAmount: weekLines.reduce(
          (sum, line) => sum + (line.total_amount || 0),
          0
        ),
      });
    }
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
  }
  return weeks;
});
</script>

<style scoped>
.card {
  @apply bg-white rounded-lg overflow-hidden;
}
.card-body {
  @apply p-4;
}
table {
  @apply min-w-full;
}
th,
td {
  @apply border border-gray-200;
}
th {
  @apply uppercase text-sm;
}
td {
  @apply align-middle;
}
thead th {
  @apply bg-gray-100;
}
tr:hover {
  @apply bg-gray-50;
}
</style>
