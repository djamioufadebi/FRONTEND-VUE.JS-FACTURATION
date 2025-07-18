<!-- <template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">Clients</h3>
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-600 dark:text-gray-400">{{ clients.length }} client(s) actif(s)</span>
        </div>
      </div>
    </div>
    <div class="border-b border-gray-200 dark:border-gray-700">
      <nav class="flex space-x-8 px-6" aria-label="Tabs">
        <button
          v-for="client in clients"
          :key="client.id"
          @click="$emit('select-client', client.id)"
          :class="[
            'py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap',
            selectedClientId === client.id
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
          ]"
          :disabled="disabled">
          <div class="flex items-center space-x-2">
            <div class="w-2 h-2 rounded-full" :class="getClientStatusColor(getClientWeeklyHours(client.id))"></div>
            <span>{{ client.name }}</span>
            <span v-if="getClientWeeklyHours(client.id) > 0" class="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full text-xs">
              {{ getClientWeeklyHours(client.id) }}h
            </span>
          </div>
        </button>
      </nav>
    </div>
  </div>
</template>
 <script setup lang="ts">
import type { Client } from '../../stores/clients'
import { getClientStatusColor } from '../../utils/utils'
import { useTimesheetStore } from '../../stores/timesheets'
import { computed } from 'vue'

 defineProps<{
  clients: Client[]
  selectedClientId: number | null
  disabled: boolean
}>()
const emit = defineEmits(['select-client'])

const timesheetStore = useTimesheetStore()
const getClientWeeklyHours = computed(() => (clientId: number) => {
  const timesheet = timesheetStore.timesheets.find(t => t.client_id === clientId && t.date === timesheetStore.selectedWeek.value)
  return timesheet ? timesheet.total_hours : 0
})
</script> -->
<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">Clients</h3>
        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-600 dark:text-gray-400">{{ clients.length }} client(s) actif(s)</span>
        </div>
      </div>
    </div>
    <div class="border-b border-gray-200 dark:border-gray-700">
      <nav class="flex space-x-8 px-6" aria-label="Tabs">
        <button
          v-for="client in clients"
          :key="client.id"
          @click="$emit('select-client', client.id)"
          :class="[
            'py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap',
            selectedClientId === client.id
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
          ]"
          :disabled="disabled">
          <div class="flex items-center space-x-2">
            <div class="w-2 h-2 rounded-full" :class="getClientStatusColor(getClientWeeklyHours(client.id))"></div>
            <span>{{ client.name }}</span>
            <span v-if="getClientWeeklyHours(client.id) > 0" class="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full text-xs">
              {{ getClientWeeklyHours(client.id) }}h
            </span>
          </div>
        </button>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Client } from '../../stores/clients'
import { getClientStatusColor } from '../../utils/utils'
import { useTimesheetStore } from '../../stores/timesheets'
import { computed, Ref } from 'vue'

defineProps<{
  clients: Client[]
  selectedClientId: number | null
  disabled: boolean
}>()
const emit = defineEmits(['select-client'])

const timesheetStore = useTimesheetStore()

// Typage explicite pour s'assurer que selectedWeek est un Ref<string>
const getClientWeeklyHours = computed((): ((clientId: number) => number) => {
  return (clientId: number) => {
    const selectedWeekValue = (timesheetStore.selectedWeek as unknown as Ref<string>).value // Forçage du typage
    const timesheet = timesheetStore.timesheets.find(t => t.client_id === clientId && t.date === selectedWeekValue)
    return timesheet ? timesheet.total_hours : 0
  }
})
</script>