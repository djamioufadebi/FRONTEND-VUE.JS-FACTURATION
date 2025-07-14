<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Total Clients</p>
            <p class="text-2xl font-bold text-gray-900">{{ clientsCount }}</p>
          </div>
          <div class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <UsersIcon class="h-6 w-6 text-primary-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Factures</p>
            <p class="text-2xl font-bold text-gray-900">{{ invoicesCount }}</p>
          </div>
          <div class="h-12 w-12 bg-success-100 rounded-lg flex items-center justify-center">
             <DocumentTextIcon class="h-6 w-6 text-success-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Revenus</p>
            <p class="text-2xl font-bold text-gray-900">
                <!-- {{ formatCurrency(totalRevenue) }} -->
                {{ (totalRevenue) }} CAD
            </p>
          </div>
          <div class="h-12 w-12 bg-warning-100 rounded-lg flex items-center justify-center">
            <CurrencyDollarIcon class="h-6 w-6 text-warning-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Dépenses</p>
            <p class="text-2xl font-bold text-red-600">
                <!-- {{ formatCurrency(totalExpenses) }} -->
                {{ (totalExpenses) }} CAD
            </p>
          </div>
          <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
             <ArrowTrendingDownIcon class="h-6 w-6 text-red-600" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue';
import { UsersIcon } from '@heroicons/vue/24/outline';
import { CurrencyDollarIcon } from '@heroicons/vue/24/outline';
import { DocumentTextIcon } from '@heroicons/vue/24/outline';
import { ArrowTrendingDownIcon } from '@heroicons/vue/24/outline';


defineProps<{
  clientsCount: number;
  invoicesCount: number;
  totalRevenue: number;
  totalExpenses: number;
  formatCurrency: (amount: number) => string;
}>();

</script>