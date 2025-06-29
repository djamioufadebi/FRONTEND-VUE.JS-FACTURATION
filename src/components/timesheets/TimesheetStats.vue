<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Heures cette semaine</p>
            <p class="text-2xl font-bold text-gray-900">{{ totalHours }}h</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <ClockIcon class="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Heures facturables</p>
            <p class="text-2xl font-bold text-green-600">{{ totalBillableHours }}h</p>
          </div>
          <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
            <CurrencyDollarIcon class="h-6 w-6 text-green-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Montant à facturer</p>
            <p class="text-2xl font-bold text-primary-600">{{ formatCurrency(totalAmount) }}</p>
          </div>
          <div class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <DocumentTextIcon class="h-6 w-6 text-primary-600" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Efficacité</p>
            <p class="text-2xl font-bold text-purple-600">{{ efficiencyRate }}%</p>
          </div>
          <div class="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <ChartBarIcon class="h-6 w-6 text-purple-600" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ClockIcon} from '@heroicons/vue/24/outline'
import { CurrencyDollarIcon } from '@heroicons/vue/24/outline'
import { DocumentTextIcon } from '@heroicons/vue/24/outline'
import { ChartBarIcon } from '@heroicons/vue/24/outline'
defineProps<{
  totalHours: number
  totalBillableHours: number
  totalAmount: number
  efficiencyRate: number
  formatCurrency: (amount: number) => string
}>()
</script>