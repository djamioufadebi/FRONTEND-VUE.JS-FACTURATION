<template>
  <div class="container mx-auto px-2 py-2">
    <!-- Première ligne : 4 cartes -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div
        class="card bg-white shadow-lg rounded-lg p-2 hover:shadow-xl transition-shadow duration-300 max-h-32"
      >
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">
                Revenus Hors Taxes
              </p>
              <p class="text-xl font-bold text-green-600">
                {{ formatCurrency(reportData.summary.revenue) }}
              </p>
            </div>
            <div
              class="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center"
            >
              <CheckCircleIcon class="h-5 w-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>
      <div
        class="card bg-white shadow-lg rounded-lg p-2 hover:shadow-xl transition-shadow duration-300 max-h-32"
      >
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-lg font-medium text-gray-600">Taxes Perçues</p>
              <p class="text-xl font-bold text-blue-600">
                {{
                  formatCurrency(
                    calculateTaxCollected(reportData.summary.revenue)
                  )
                }}
              </p>
            </div>
            <div
              class="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center"
            >
              <CalculatorIcon class="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </div>
      </div>
      <div
        class="card bg-white shadow-lg rounded-lg p-2 hover:shadow-xl transition-shadow duration-300 max-h-32"
      >
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-lg font-medium text-gray-600">Revenu TTC</p>
              <p class="text-xl font-bold text-green-600">
                {{
                  formatCurrency(
                    calculateTotalRevenue(reportData.summary.revenue)
                  )
                }}
              </p>
            </div>
            <div
              class="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center"
            >
              <BanknotesIcon class="h-5 w-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>
      <div
        class="card bg-white shadow-lg rounded-lg p-2 hover:shadow-xl transition-shadow duration-300 max-h-32"
      >
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-lg font-medium text-gray-600">Profit</p>
              <p
                class="text-xl font-bold"
                :class="
                  reportData.summary.profit >= 0
                    ? 'text-green-600'
                    : 'text-red-600'
                "
              >
                {{ formatCurrency(reportData.summary.profit) }}
              </p>
            </div>
            <div
              class="h-10 w-10 rounded-lg flex items-center justify-center"
              :class="
                reportData.summary.profit >= 0 ? 'bg-green-100' : 'bg-red-100'
              "
            >
              <ArrowTrendingUpIcon
                class="h-5 w-5"
                :class="
                  reportData.summary.profit >= 0
                    ? 'text-green-600'
                    : 'text-red-600'
                "
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Deuxième ligne : 2 cartes -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
      <!-- Card 1: Paiement Reçu -->
      <div
        class="card bg-white shadow-lg rounded-lg p-2 hover:shadow-xl transition-shadow duration-300 max-h-40"
      >
        <div class="card-body">
          <div class="flex flex-col">
            <p class="text-lg font-bold text-gray-700 mb-2">Paiement Reçu</p>
            <div class="space-y-2">
              <div class="flex justify-between">
                <p class="text-lg font-semibold text-green-600">
                  Factures payées
                </p>
                <p class="text-sm font-semibold text-green-600">
                  {{ reportData.summary.paid_invoices ?? 0 }} $
                </p>
              </div>
              <div class="flex justify-between">
                <p class="text-sm font-semibold text-yellow-600">
                  Factures en attente
                </p>
                <p class="text-sm font-semibold text-yellow-600">
                  {{ reportData.summary.pending_invoices ?? 0 }} $
                </p>
              </div>
            </div>
            <div class="mt-2">
              <div
                class="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center"
              >
                <SlashIcon class="h-5 w-5 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Card 2: Profit et Marge -->
      <div
        class="card bg-white shadow-lg rounded-lg p-2 hover:shadow-xl transition-shadow duration-300 max-h-40"
      >
        <div class="card-body flex items-center justify-center">
          <div class="flex flex-col w-1/2">
            <p class="text-lg font-bold text-gray-700 mb-1">Profit</p>
            <p class="text-xs font-semibold text-gray-700 mb-1">
              (Revenu HT - Dépenses)
            </p>
            <p
              class="text-lg font-semibold"
              :class="
                reportData.summary.profit >= 0
                  ? 'text-green-600'
                  : 'text-red-600'
              "
            >
              {{ formatCurrency(reportData.summary.profit) }}
            </p>

            <div class="mt-1">
              <div
                class="h-10 w-10 rounded-full flex items-center justify-center"
                :class="
                  reportData.summary.profit >= 0 ? 'bg-green-100' : 'bg-red-100'
                "
              >
                <p
                  class="h-5 w-5"
                  :class="
                    reportData.summary.profit >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  "
                >
                  {{ reportData.summary.profit >= 0 ? "↑" : "↓" }}
                </p>
              </div>
            </div>
          </div>
          <div class="w-1/2 border-2xl border-gray-200 ml-2">
            <div class="flex flex-col">
              <p class="text-sm font-bold text-gray-700 mb-1">Marge</p>
              <p class="text-xs font-semibold text-gray-700 mb-1">
                (Profit / Revenu HT) * 100
              </p>
              <p
                class="text-lg font-semibold"
                :class="
                  reportData.summary.profit_margin >= 0
                    ? 'text-green-600'
                    : 'text-red-600'
                "
              >
                {{ (reportData.summary.profit_margin ?? 0).toFixed(1) }}%
              </p>
              <div class="mt-1">
                <div
                  class="h-10 w-10 rounded-full flex items-center justify-center"
                  :class="
                    reportData.summary.profit_margin >= 0
                      ? 'bg-green-100'
                      : 'bg-red-100'
                  "
                >
                  <p
                    class="h-5 w-5"
                    :class="
                      reportData.summary.profit_margin >= 0
                        ? 'text-green-600'
                        : 'text-red-600'
                    "
                  >
                    {{ reportData.summary.profit_margin >= 0 ? "↑" : "↓" }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowTrendingUpIcon } from "@heroicons/vue/24/outline";

import {
  CheckCircleIcon,
  CalculatorIcon,
  BanknotesIcon,
  SlashIcon,
} from "@heroicons/vue/24/outline";

interface ReportData {
  invoices: {
    count: number;
    total: number;
    by_status: { [key: string]: { count: number; total: number } };
    by_client: { client_name: string; count: number; total: number }[];
  };
  expenses: {
    count: number;
    total: number;
    by_category: { [key: string]: { count: number; total: number } };
  };
  summary: {
    revenue: number;
    expenses: number;
    profit: number;
    profit_margin: number;
    paid_invoices: number;
    pending_invoices: number;
  };
}

defineProps<{
  reportData: ReportData;
}>();

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(
    amount
  );

const calculateTaxCollected = (revenue: number) => {
  const TPS_RATE = 5.0;
  const TVQ_RATE = 9.975;
  const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE;
  return (revenue * TOTAL_TAX_RATE) / 100;
};

const calculateTotalRevenue = (revenue: number) => {
  return revenue + calculateTaxCollected(revenue);
};
</script>
