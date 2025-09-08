<!-- <template>
  <div class="timesheet-cell relative min-h-[40px] p-1 border border-gray-200 bg-white rounded hover:bg-gray-50 transition-all duration-200">
    <div v-if="!isEditing" class="entry-display flex items-center justify-center h-full cursor-pointer" @click="startEditing">
      <span class="text-xs font-medium text-blue-600">{{ entry?.hours || 0 }}h</span>
    </div>
    <div v-else class="entry-form p-1 bg-gray-50 rounded space-y-1">
      <div class="form-group">
        <input
          v-model.number="form.hours"
          type="number"
          step="0.25"
          min="0"
          max="24"
          class="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          @input="handleInput"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import type { TimesheetEntry } from '../../stores/timesheets'
import { debounce } from 'lodash'

interface Props {
  date: string
  clientId: number | null
  entry?: TimesheetEntry | null
  hourlyRate?: number
}

interface Emits {
  (e: 'update', entry: TimesheetEntry): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isEditing = ref(false)

const form = reactive<TimesheetEntry>({
  client_id: props.clientId || 0,
  date: props.date,
  hours: 0,
  hourly_rate: props.hourlyRate || 0,
  total: 0,
  is_billable: true,
  status: 'draft',
  start_time: '09:00',
  end_time: '17:00'
})

watch(() => props.entry, (newEntry) => {
  if (newEntry) {
    Object.assign(form, {
      ...newEntry,
      hourly_rate: Number(newEntry.hourly_rate) || props.hourlyRate || 0,
      total: (Number(newEntry.hours) || 0) * (Number(newEntry.hourly_rate) || props.hourlyRate || 0)
    })
  } else {
    Object.assign(form, {
      client_id: props.clientId || 0,
      date: props.date,
      hours: 0, // Réinitialiser à 0 au lieu de 7 pour éviter des valeurs par défaut incorrectes
      hourly_rate: props.hourlyRate || 0,
      total: 0,
      is_billable: true,
      status: 'draft',
      start_time: '09:00',
      end_time: '17:00'
    })
  }
}, { immediate: true })

const calculateTotal = () => {
  form.total = (form.hours || 0) * (form.hourly_rate || props.hourlyRate || 0)
}

const startEditing = () => {
  isEditing.value = true
}

const handleInput = debounce(() => {
  if (!form.client_id || form.hours < 0 || form.hours > 24) return
  calculateTotal()
  emit('update', { ...form })
}, 300)
</script>

<style scoped>
.timesheet-cell {
  min-height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.entry-display {
  width: 100%;
  height: 100%;
}

.entry-form {
  width: 100%;
}
</style> -->

<template>
  <div class="timesheet-cell relative min-h-[40px] p-1 border border-gray-200 bg-white rounded hover:bg-gray-50 transition-all duration-200">
    <div v-if="!isEditing" class="entry-display flex items-center justify-center h-full cursor-pointer" @click="startEditing">
      <span class="text-xs font-medium text-blue-600">{{ form.hours || 0 }}h</span>
    </div>
    <div v-else class="entry-form p-1 bg-gray-50 rounded space-y-1">
      <div class="form-group">
        <input
          v-model.number="form.hours"
          type="number"
          step="0.25"
          min="0"
          max="24"
          class="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          @input="handleInput"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import type { TimesheetEntry } from '../../stores/timesheets'
import { debounce } from 'lodash'

interface Props {
  date: string
  clientId: number | null
  entry?: TimesheetEntry | null
  hourlyRate?: number
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

interface Emits {
  (e: 'update', entry: TimesheetEntry): void
}

const isEditing = ref(false)

const form = reactive<TimesheetEntry>({
  client_id: props.clientId || 0,
  date: props.date,
  hours: 0,
  hourly_rate: props.hourlyRate || 0,
  total: 0,
  is_billable: true,
  status: 'draft',
  start_time: '09:00',
  end_time: '17:00'
})

watch(() => props.entry, (newEntry) => {
  if (newEntry) {
    Object.assign(form, {
      ...newEntry,
      hourly_rate: Number(newEntry.hourly_rate) || props.hourlyRate || 0,
      total: (Number(newEntry.hours) || 0) * (Number(newEntry.hourly_rate) || props.hourlyRate || 0)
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
      end_time: '17:00'
    })
  }
}, { immediate: true })

const calculateTotal = () => {
  form.total = (form.hours || 0) * (form.hourly_rate || props.hourlyRate || 0)
}

const startEditing = () => {
  isEditing.value = true
}

const handleInput = debounce(() => {
  if (!form.client_id || form.hours < 0 || form.hours > 24) return
  calculateTotal()
  emit('update', { ...form }) // Émettre l'événement pour mise à jour locale dans le parent
}, 300)
</script>

<style scoped>
/* Styles inchangés */
</style>