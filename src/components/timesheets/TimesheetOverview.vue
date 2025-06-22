<!-- <template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ timesheet.total_hours }}h</div>
          <div class="text-sm text-gray-600">Heures totales</div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <div class="text-2xl font-bold text-green-600">{{ timesheet.total_billable_hours }}h</div>
          <div class="text-sm text-gray-600">Heures facturables</div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <div class="text-2xl font-bold text-primary-600">{{ formatCurrency(timesheet.total_amount) }}</div>
          <div class="text-sm text-gray-600">Montant total</div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium" :class="getStatusClass(timesheet.status)">
            {{ getStatusLabel(timesheet.status) }}
          </span>
          <div class="text-sm text-gray-600 mt-1">Statut</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

defineProps<{
  timesheet: any
  formatCurrency: (amount: number) => string
  getStatusClass: (status: string) => string
  getStatusLabel: (status: string) => string
}>()
</script> -->
<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <div class="text-2xl font-bold text-gray-900">{{ timesheet.total_hours }}h</div>
          <div class="text-sm text-gray-600">Heures totales</div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <div class="text-2xl font-bold text-green-600">{{ timesheet.total_billable_hours }}h</div>
          <div class="text-sm text-gray-600">Heures facturables</div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <div class="text-2xl font-bold text-primary-600">{{ formatCurrency(timesheet.total_amount) }}</div>
          <div class="text-sm text-gray-600">Montant total</div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="text-center">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium" :class="getStatusClass(timesheet.status)">
            {{ getStatusLabel(timesheet.status) }}
          </span>
          <div class="text-sm text-gray-600 mt-1">Statut</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

defineProps<{
  timesheet: { total_hours: number; total_billable_hours: number; total_amount: number; status: string }
  formatCurrency: (amount: number) => string
  getStatusClass: (status: string) => string
  getStatusLabel: (status: string) => string
}>()
</script>
