<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Revenus</p>
            <p class="text-2xl font-bold text-green-600">{{ formatCurrency(reportData.summary.revenue) }}</p>
          </div>
          <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">

          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Dépenses</p>
            <p class="text-2xl font-bold text-red-600">{{ formatCurrency(reportData.summary.expenses) }}</p>
          </div>
          <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Profit</p>
            <p class="text-2xl font-bold" :class="reportData.summary.profit >= 0 ? 'text-green-600' : 'text-red-600'">
              {{ formatCurrency(reportData.summary.profit) }}
            </p>
          </div>
          <div class="h-12 w-12 rounded-lg flex items-center justify-center"
               :class="reportData.summary.profit >= 0 ? 'bg-green-100' : 'bg-red-100'">
            <CurrencyDollarIcon class="h-6 w-6" :class="reportData.summary.profit >= 0 ? 'text-green-600' : 'text-red-600'" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Marge</p>
            <p class="text-2xl font-bold" :class="reportData.summary.profit_margin >= 0 ? 'text-green-600' : 'text-red-600'">
              {{ (reportData.summary.profit_margin ?? 0).toFixed(1) }}%
            </p>
          </div>
          <div class="h-12 w-12 rounded-lg flex items-center justify-center"
               :class="reportData.summary.profit_margin >= 0 ? 'bg-green-100' : 'bg-red-100'">
            <ChartBarIcon class="h-6 w-6" :class="reportData.summary.profit_margin >= 0 ? 'text-green-600' : 'text-red-600'" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CurrencyDollarIcon } from '@heroicons/vue/24/outline';
import { ChartBarIcon } from '@heroicons/vue/24/outline';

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
    profit_margin: number
  };
}

defineProps<{
  reportData: ReportData;
}>();

const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount);
</script>

