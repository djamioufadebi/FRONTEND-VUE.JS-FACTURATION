<template>
  <div class="timesheet-cell relative min-h-[100px] p-2 border border-gray-200 bg-white rounded-md shadow-sm transition-all">
    <!-- Entry Display Mode -->
    <div v-if="!isEditing && entry" class="entry-display flex flex-col h-full justify-between group">
      <div class="entry-summary space-y-1">
        <div class="hours-display text-lg font-semibold text-blue-600">{{ entry.hours }}h</div>
        <div v-if="entry.start_time && entry.end_time" class="time-range text-xs text-gray-500">
          {{ formatTime(entry.start_time) }} - {{ formatTime(entry.end_time) }}
        </div>
        <div class="total-display text-sm font-medium text-green-600">{{ formatCurrency(entry.total) }}</div>
      </div>
      <div class="entry-actions flex justify-end space-x-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button @click="startEditing" class="edit-btn p-1 rounded-full text-gray-400 hover:text-blue-600 transition-colors duration-200" title="Modifier">
          <Edit class="w-4 h-4" />
        </button>
        <button @click="deleteEntry" class="delete-btn p-1 rounded-full text-gray-400 hover:text-red-600 transition-colors duration-200" title="Supprimer">
          <Trash2 class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!isEditing && !entry" class="empty-state flex items-center justify-center h-full">
      <button @click="startEditing" class="add-entry-btn flex items-center px-3 py-1.5 text-sm text-gray-600 bg-gray-50 hover:bg-blue-50 hover:text-blue-600 rounded-md transition-colors duration-200" title="Ajouter une entrée">
        <Plus class="w-4 h-4 mr-1" />
        Ajouter
      </button>
    </div>

    <!-- Edit Mode -->
    <div v-else class="entry-form space-y-3 p-1 bg-gray-50 rounded-md shadow-inner">
      <form @submit.prevent="saveEntry" class="space-y-3">
        <div class="form-group space-y-1">
          <label class="form-label block text-xs font-medium text-gray-700">Heures</label>
          <input
            v-model.number="form.hours"
            type="number"
            step="0.25"
            min="0"
            max="24"
            :class="['form-input hours-input w-full px-2 py-1 text-sm border rounded-md focus:ring-2 focus:ring-blue-500', form.hours < 0 ? 'border-red-500' : 'border-gray-300']"
            placeholder="0.00"
            @input="calculateTimeFromHours"
          />
        </div>
        <div class="form-group space-y-1">
          <label class="form-label block text-xs font-medium text-gray-700">Horaires</label>
          <div class="time-inputs flex items-center space-x-2">
            <input
              v-model="form.start_time"
              type="time"
              class="form-input time-input flex-1 px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              @change="calculateHoursFromTime"
            />
            <span class="time-separator text-gray-400">-</span>
            <input
              v-model="form.end_time"
              type="time"
              class="form-input time-input flex-1 px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              @change="calculateHoursFromTime"
            />
          </div>
        </div>
        <div class="form-group space-y-1">
          <label class="form-label block text-xs font-medium text-gray-700">Montant</label>
          <input
            v-model="form.total"
            type="text"
            class="form-input w-full px-2 py-1 text-sm border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
            readonly
          />
        </div>
        <div class="form-group">
          <label class="flex items-center">
            <input
              v-model="form.is_billable"
              type="checkbox"
              class="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span class="ml-2 text-sm text-gray-700">Facturable</span>
          </label>
        </div>
        <div class="form-actions flex justify-end space-x-2">
          <button type="submit" class="save-btn flex items-center px-3 py-1 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors duration-200" :disabled="saving">
            <Save class="w-4 h-4 mr-1" />
            {{ saving ? 'Sauvegarde...' : 'Sauver' }}
          </button>
          <button type="button" @click="cancelEditing" class="cancel-btn flex items-center px-3 py-1 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors duration-200">
            <X class="w-4 h-4 mr-1" />
            Annuler
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { Edit } from 'lucide-vue-next'
import { Trash2 } from 'lucide-vue-next'
import { Plus } from 'lucide-vue-next'
import { Save } from 'lucide-vue-next'
import { X } from 'lucide-vue-next'
import type { TimesheetEntry } from '../../stores/timesheets'

interface FormData extends Omit<TimesheetEntry, 'id' | 'description' | 'start_time' | 'end_time'> {
  id?: number
  description?: string
  start_time?: string
  end_time?: string
  hours: number
}

interface Props {
  date: string
  clientId: number | null
  projectName?: string
  entry?: TimesheetEntry | null
  hourlyRate?: string | number
}

interface Emits {
  (e: 'update', entry: TimesheetEntry): void
  (e: 'delete', entryId: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isEditing = ref(false)
const saving = ref(false)

const normalizedHourlyRate = computed(() => {
  if (typeof props.hourlyRate === 'string') return parseFloat(props.hourlyRate) || 0
  return props.hourlyRate || 0
})

const form = reactive<FormData>({
  client_id: props.clientId || 0,
  date: props.date,
  description: '',
  hours: 0,
  start_time: '',
  end_time: '',
  is_billable: true,
  status: 'draft',
  hourly_rate: normalizedHourlyRate.value,
  total: 0
})

watch(() => props.entry, (newEntry) => {
  if (newEntry) Object.assign(form, { ...newEntry, total: newEntry.hours * (newEntry.hourly_rate || normalizedHourlyRate.value) })
}, { immediate: true })

watch(() => props.clientId, (newClientId) => {
  form.client_id = newClientId || 0
})

watch(() => normalizedHourlyRate.value, (newRate) => {
  form.hourly_rate = newRate
  calculateTotal()
})

const calculateTotal = () => {
  form.total = form.hours * (form.hourly_rate || 0)
}

const calculateHoursFromTime = () => {
  if (form.start_time && form.end_time) {
    const start = new Date(`2000-01-01T${form.start_time}:00`)
    const end = new Date(`2000-01-01T${form.end_time}:00`)
    if (end > start) {
      const diffMs = end.getTime() - start.getTime()
      const diffHours = diffMs / (1000 * 60 * 60)
      form.hours = Math.round(diffHours * 4) / 4
      calculateTotal()
    }
  }
}

const calculateTimeFromHours = () => {
  if (form.hours && form.start_time) {
    const start = new Date(`2000-01-01T${form.start_time}:00`)
    const end = new Date(start.getTime() + (form.hours * 60 * 60 * 1000))
    form.end_time = end.toTimeString().slice(0, 5)
    calculateTotal()
  }
}

const startEditing = () => {
  if (!props.entry) {
    Object.assign(form, {
      client_id: props.clientId || 0,
      date: props.date,
      description: '',
      hours: 0,
      start_time: '08:00',
      end_time: '17:00',
      is_billable: true,
      status: 'draft',
      hourly_rate: normalizedHourlyRate.value,
      total: 0
    })
  }
  isEditing.value = true
}

const cancelEditing = () => {
  isEditing.value = false
  if (props.entry) Object.assign(form, { ...props.entry, total: props.entry.hours * (props.entry.hourly_rate || normalizedHourlyRate.value) })
}

const saveEntry = async () => {
  if (!form.client_id || !form.hours || form.hours <= 0 || form.hours > 24) return
  saving.value = true
  try {
    calculateTotal()
    console.log('Saving entry:', form) // Log des données avant envoi
    emit('update', form as TimesheetEntry)
    isEditing.value = false
  } catch (error) {
    console.error('Error saving entry in cell:', error)
  } finally {
    saving.value = false
  }
}

const deleteEntry = () => {
  if (props.entry?.id && confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) emit('delete', props.entry.id)
}

const formatTime = (time: string) => time ? time.slice(0, 5) : ''
const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
</script>

<style scoped>
.timesheet-cell {
  min-height: 100px;
  padding: 0.5rem;
  border: 1px solid #e5e7eb;
  background-color: white;
  border-radius: 0.375rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.entry-display {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: space-between;
}

.entry-summary {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.hours-display {
  font-size: 1.125rem;
  font-weight: 600;
  color: #2563eb;
}

.time-range {
  font-size: 0.75rem;
  color: #6b7280;
}

.total-display {
  font-size: 0.875rem;
  font-weight: 500;
  color: #10b981;
}

.entry-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.5rem;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.entry-actions:hover {
  opacity: 1;
}

.edit-btn,
.delete-btn {
  padding: 0.25rem;
  border-radius: 9999px;
  color: #9ca3af;
  transition: color 0.2s ease;
}

.edit-btn:hover {
  color: #3b82f6;
}

.delete-btn:hover {
  color: #ef4444;
}

.empty-state {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-entry-btn {
  display: flex;
  align-items: center;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  color: #4b5563;
  background-color: #f9fafb;
  border-radius: 0.375rem;
  transition: all 0.2s ease;
}

.add-entry-btn:hover {
  background-color: #dbeafe;
  color: #3b82f6;
}

.entry-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.25rem;
  background-color: #f9fafb;
  border-radius: 0.375rem;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.form-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 500;
  color: #374151;
}

.form-input {
  width: 100%;
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  ring-width: 2px;
  ring-color: #3b82f6;
  border-color: #3b82f6;
}

.hours-input {
  text-align: center;
  font-weight: 500;
}

.time-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.time-input {
  flex: 1;
}

.time-separator {
  color: #9ca3af;
}

.form-checkbox {
  height: 1rem;
  width: 1rem;
  color: #2563eb;
  border-color: #d1d5db;
  border-radius: 0.25rem;
}

.form-checkbox:focus {
  ring-width: 2px;
  ring-color: #3b82f6;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.save-btn {
  display: flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
  background-color: #3b82f6;
  border-radius: 0.375rem;
  transition: background-color 0.2s ease;
}

.save-btn:hover {
  background-color: #2563eb;
}

.save-btn:disabled {
  opacity: 0.5;
}

.cancel-btn {
  display: flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
  background-color: #e5e7eb;
  border-radius: 0.375rem;
  transition: background-color 0.2s ease;
}

.cancel-btn:hover {
  background-color: #d1d5db;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>