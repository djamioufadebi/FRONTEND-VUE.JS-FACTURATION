<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">
        Feuilles de temps ({{ filteredTimesheets.length }})
      </h3>
    </div>
    <div v-if="loading" class="card-body">
      <div class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600">Chargement...</span>
      </div>
    </div>
    <div v-else-if="filteredTimesheets.length === 0" class="card-body">
      <div class="text-center py-8">
        <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-lg text-gray-900">Aucune feuille de temps</p>
        <p class="text-gray-500">Créez votre première feuille de temps</p>
        <button @click="$emit('create-new-timesheet')" class="mt-4 btn-primary">
          Créer une feuille de temps
        </button>
      </div>
    </div>
    <div v-else class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Semaine
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Heures totales
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Heures facturables
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Montant
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Statut
            </th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="timesheet in filteredTimesheets" :key="timesheet.id" class="hover:bg-gray-50 transition-colors">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">
                {{ formatWeekRange(timesheet.week_start) }}
              </div>
              <div class="text-sm text-gray-500">{{ timesheet.entries.length }} entrées</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ timesheet.total_hours }}h
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ timesheet.total_billable_hours }}h
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ formatCurrency(timesheet.total_amount) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusClass(timesheet.status)">
                {{ getStatusLabel(timesheet.status) }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <div class="flex items-center justify-end space-x-2">
                <router-link 
                  :to="`/timesheets/${timesheet.id}`"
                  class="text-primary-600 hover:text-primary-900 transition-colors"
                >
                  Modifier
                </router-link>
                <button
                  v-if="timesheet.status === 'approved' && timesheet.total_billable_hours > 0"
                  @click="$emit('generate-invoice', timesheet)"
                  class="text-green-600 hover:text-green-900 transition-colors"
                >
                  Facturer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ClockIcon } from '@heroicons/vue/24/outline'
defineProps<{
  filteredTimesheets: any[]
  loading: boolean
  formatCurrency: (amount: number) => string
  formatWeekRange: (date: string) => string
  getStatusClass: (status: string) => string
  getStatusLabel: (status: string) => string
}>()
defineEmits(['create-new-timesheet', 'generate-invoice'])
</script> -->

<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">
        Feuilles de temps ({{ filteredTimesheets.length }})
      </h3>
    </div>
    <div v-if="loading" class="card-body">
      <div class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600">Chargement...</span>
      </div>
    </div>
    <div v-else-if="filteredTimesheets.length === 0" class="card-body">
      <div class="text-center py-8">
        <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-lg text-gray-900">Aucune feuille de temps</p>
        <p class="text-gray-500">Créez votre première feuille de temps</p>
        <button @click="$emit('create-new-timesheet')" class="mt-4 btn-primary">
          Créer une feuille de temps
        </button>
      </div>
    </div>
    <div v-else class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Heures totales
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Heures facturables
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Montant
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Statut
            </th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="timesheet in filteredTimesheets" :key="timesheet.id" class="hover:bg-gray-50 transition-colors">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">
                {{ formatWeekRange ? formatWeekRange(timesheet.date) : timesheet.date }}
              </div>
              <div class="text-sm text-gray-500">1 entrée</div> 
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ timesheet.hours }}h
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ timesheet.is_billable ? timesheet.hours : 0 }}h
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ formatCurrency(timesheet.is_billable ? timesheet.hours * (timesheet.client?.hourly_rate || 0) : 0) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusClass(timesheet.status)">
                {{ getStatusLabel(timesheet.status) }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <div class="flex items-center justify-end space-x-2">
                <router-link 
                  :to="`/timesheets/${timesheet.id}`"
                  class="text-primary-600 hover:text-primary-900 transition-colors"
                >
                  Modifier
                </router-link>
                <button
                  v-if="timesheet.status === 'approved' && timesheet.is_billable"
                  @click="$emit('generate-invoice', timesheet)"
                  class="text-green-600 hover:text-green-900 transition-colors"
                >
                  Facturer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ClockIcon } from '@heroicons/vue/24/outline'
import { defineProps, defineEmits } from 'vue'

defineProps<{
  filteredTimesheets: any[]
  loading: boolean
  formatCurrency: (amount: number) => string
  formatWeekRange: (date: string) => string
  getStatusClass: (status: string) => string
  getStatusLabel: (status: string) => string
}>()

defineEmits(['create-new-timesheet', 'generate-invoice'])
</script>