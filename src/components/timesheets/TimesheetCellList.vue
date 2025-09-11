<template>
  <div class="timesheet-cell relative min-h-[40px] p-1 border border-gray-200 bg-white rounded hover:bg-gray-50 transition-all duration-200 dark:bg-gray-800 dark:border-gray-600">
    <!-- <div v-if="readOnly" class="entry-display flex items-center justify-center h-full">-->
    <!-- <div v-if="readOnly" class="entry-display flex items-center justify-center h-full">
      <span class="text-xs font-medium text-gray-500 dark:text-gray-400">
        {{ entry?.hours || 0 }}h
        <span v-if="entry?.hours" class="ml-1 text-xs text-gray-400 dark:text-gray-500">(Facturé)</span>
      </span>
    </div>  -->
    <div v-if="!isEditing" class="entry-display flex items-center justify-center h-full cursor-pointer" @click="startEditing">
      <span class="text-xs font-medium text-blue-600 dark:text-blue-400">{{ entry?.hours || 0 }}h</span>
    </div>
    <div v-else class="entry-form p-1 bg-gray-50 rounded space-y-1 dark:bg-gray-700">
      <div class="form-group">
        <input
          v-model.number="form.hours"
          type="number"
          step="0.25"
          min="0"
          max="24"
          class="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
          @blur="handleUpdate"
          @keyup.enter="handleUpdate"
          :disabled="isUpdating"
        />
      </div>
      <div v-if="isUpdating" class="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-50 rounded">
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import type { TimesheetEntry } from '../../stores/timesheets'

interface Props {
  date: string
  clientId: number | null
  entry?: TimesheetEntry | null
  timesheetId: number
  hourlyRate?: number
  // readOnly?: boolean
}

interface Emits {
  (e: 'update', entry: TimesheetEntry): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isEditing = ref(false)
const isUpdating = ref(false)

const form = reactive<Partial<TimesheetEntry>>({
  client_id: props.clientId || 0,
  date: props.date,
  hours: 0,
  hourly_rate: props.hourlyRate || 0,
  total: 0,
  is_billable: true,
  status: 'draft',
  start_time: '09:00',
  end_time: '17:00',
  id: props.entry?.id,
  timesheet_id: props.timesheetId
})

watch(() => props.entry, (newEntry) => {
  if (newEntry) {
    Object.assign(form, {
      ...newEntry,
      total: (newEntry.hours || 0) * (newEntry.hourly_rate || props.hourlyRate || 0),
      id: newEntry.id,
      timesheet_id: props.timesheetId
    })
  } else {
    Object.assign(form, {
      client_id: props.clientId || 0,
      date: props.date,
      hours: 0,
      hourly_rate: props.hourlyRate || 0,
      total: 0,
      is_billable: true,
      status: 'draft',
      start_time: '09:00',
      end_time: '17:00',
      id: undefined,
      timesheet_id: props.timesheetId
    })
  }
}, { immediate: true })

const calculateTotal = () => {
  form.total = (form.hours || 0) * (form.hourly_rate || props.hourlyRate || 0)
}

const startEditing = () => {
  isEditing.value = true
  // if (!props.readOnly) {
  //   isEditing.value = true
  // }
}

const handleUpdate = async () => {
  if (!form.client_id || form.hours! < 0 || form.hours! > 24) {
    isEditing.value = false // Quitter le mode édition si invalide
    return
  }
  calculateTotal()
  isUpdating.value = true
  try {
    const updatedEntry: TimesheetEntry = {
      client_id: form.client_id as number,
      date: form.date || props.date,
      hours: form.hours as number,
      hourly_rate: form.hourly_rate as number,
      total: form.total as number,
      is_billable: form.is_billable as boolean,
      status: form.status as string,
      start_time: form.start_time || '09:00',
      end_time: form.end_time || '17:00',
      id: form.id,
      timesheet_id: form.timesheet_id as number
    }
    emit('update', updatedEntry)
    isEditing.value = false // Quitter le mode édition après succès
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'entrée:', error)
  } finally {
    isUpdating.value = false
  }
}
</script>

<style scoped>
.timesheet-cell {
  @apply min-h-[40px] flex items-center justify-center relative
}

.entry-display {
  @apply w-full h-full flex items-center justify-center
}

.entry-form {
  @apply w-full
}
</style>