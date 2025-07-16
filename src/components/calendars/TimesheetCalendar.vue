<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">Feuille de temps - {{ client?.name }}</h3>
        <div class="flex items-center space-x-2">
          <button v-if="canCopyPreviousWeek" @click="$emit('copy-previous-week')" :disabled="loading" class="btn-secondary text-sm">
            <DocumentDuplicateIcon class="h-4 w-4 mr-1" /> Copier semaine précédente
          </button>
          <button v-if="timesheet?.total_billable_hours !== undefined && timesheet.total_billable_hours > 0" @click="$emit('generate-invoice')" :disabled="loading" class="btn-primary text-sm">
            <DocumentTextIcon class="h-4 w-4 mr-1" /> Générer facture
          </button>
        </div>
      </div>
    </div>
    <div class="card-body">
      <div v-if="loading" class="text-center py-4 text-gray-600 dark:text-gray-400">Chargement...</div>
      <div v-else>
        <div class="grid grid-cols-8 gap-4 mb-4">
          <div class="font-medium text-gray-600 dark:text-gray-400 text-sm">Jour</div>
          <div v-for="day in weekDays" :key="day.date" class="text-center">
            <div class="font-medium text-gray-900 dark:text-white text-sm">{{ day.name }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(day.date) }}</div>
          </div>
        </div>
        <div class="space-y-2">
          <div v-for="(entry, index) in timesheet?.entries || []" :key="entry.id || index"
               class="grid grid-cols-8 gap-4 items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div class="text-sm text-gray-600 dark:text-gray-400">{{ getDayName(entry.date) }}</div>
            <div v-for="day in weekDays" :key="day.date" class="text-center">
              <div v-if="entry.date === day.date" class="space-y-1">
                <input
                  v-if="editingEntry === entry.id"
                  v-model.number="editForm.hours"
                  type="number"
                  min="0"
                  step="0.25"
                  class="w-16 text-center form-input text-sm"
                  @blur="$emit('save-entry')"
                  @keyup.enter="$emit('save-entry')"
                  :disabled="loading"
                />
                <div v-else @click="$emit('start-edit-entry', entry)" class="cursor-pointer hover:bg-white dark:hover:bg-gray-600 rounded px-2 py-1">
                  <div class="font-medium text-gray-900 dark:text-white">{{ entry.hours }}h</div>
                  <div class="text-xs text-gray-500 dark:text-gray-400">{{ formatCurrency(entry.total) }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="grid grid-cols-8 gap-4 items-center p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg"
               v-for="n in 2" :key="n">
            <div class="text-sm text-gray-600 dark:text-gray-400">Nouveau {{ n }}</div>
            <div v-for="day in weekDays" :key="day.date" class="text-center">
              <button @click="$emit('start-new-entry', day.date)" :disabled="loading" class="w-full h-12 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                <PlusIcon class="h-5 w-5 mx-auto text-gray-400" />
              </button>
            </div>
          </div>
        </div>
        <div class="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ timesheet?.total_hours ?? 0 }}h</div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Total heures</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600 dark:text-green-400">{{ timesheet?.total_billable_hours ?? 0 }}h</div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Heures facturables</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">{{ formatCurrency(timesheet?.total_amount ?? 0) }}</div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Montant total</div>
            </div>
            <div class="text-center">
              <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium" :class="getStatusClass(timesheet?.status ?? 'draft')">
                {{ getStatusLabel(timesheet?.status ?? 'draft') }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon} from '@heroicons/vue/24/outline'
import {  DocumentDuplicateIcon } from '@heroicons/vue/24/outline'
import { DocumentTextIcon } from '@heroicons/vue/24/outline'
import { formatCurrency } from '../../utils/utils'
import {  formatDate } from '../../utils/utils'
import {   getStatusClass } from '../../utils/utils'
import {   getStatusLabel } from '../../utils/utils'
import {  getDayName } from '../../utils/utils'
import type { Timesheet, TimesheetEntry } from '../../stores/timesheets'
import type { Client } from '../../stores/clients'
import { computed } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'

const props = defineProps<{
  client: Client | undefined
  timesheet: Timesheet | null
  weekDays: { date: string; name: string }[]
  loading: boolean
  editingEntry: number | null
  editForm: Pick<TimesheetEntry, 'hours' | 'hourly_rate' | 'description' | 'project_name' | 'is_billable'>
}>()
const emit = defineEmits(['start-new-entry', 'start-edit-entry', 'save-entry', 'copy-previous-week', 'generate-invoice'])

const timesheetStore = useTimesheetStore()
const canCopyPreviousWeek = computed(() => {
  if (!props.timesheet) return false
  return props.timesheet.entries.length === 0 && props.timesheet.status === 'draft' && !timesheetStore.hasModifications(props.timesheet)
})
</script>