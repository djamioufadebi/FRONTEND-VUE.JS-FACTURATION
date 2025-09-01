<template>
    <div class="timesheet-cell relative min-h-[100px] p-2 border border-gray-200 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
      <!-- Entry Display Mode -->
      <div v-if="!isEditing && entry" class="entry-display flex flex-col h-full justify-between items-center group">
        <div class="entry-summary text-center space-y-1">
          <div class="hours-display text-lg font-semibold text-blue-600">{{ entry.hours }}h</div>
          <div v-if="entry.start_time && entry.end_time" class="time-range text-xs text-gray-500">
            {{ formatTime(entry.start_time) }} - {{ formatTime(entry.end_time) }}
          </div>
          <div class="total-display text-sm font-medium text-green-600">{{ formatCurrency(entry.total) }}</div>
        </div>
        <div class="entry-actions flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button @click="startEditing" class="edit-btn p-1 rounded-full bg-gray-100 hover:bg-blue-100 text-blue-600 transition-colors" title="Modifier">
            <Edit class="w-4 h-4" />
          </button>
          <!-- <button @click="deleteEntryCell" class="delete-btn p-1 rounded-full bg-gray-100 hover:bg-red-100 text-red-600 transition-colors" title="Supprimer">
            <Trash2 class="w-4 h-4" />
          </button> -->
        </div>
      </div>
  
      <!-- Empty State -->
      <div v-else-if="!isEditing && !entry" class="empty-state flex items-center justify-center h-full">
        <button @click="startEditing" class="add-entry-btn flex items-center px-3 py-1 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-blue-50 rounded-lg transition-all duration-200" title="Ajouter une entrée">
          <Plus class="w-4 h-4 mr-1" />
          Ajouter
        </button>
      </div>
  
      <!-- Edit Mode -->
      <div v-else class="entry-form p-2 bg-gray-50 rounded-lg shadow-inner space-y-2">
        <form @submit.prevent="saveEntry" class="space-y-2">
          <div class="form-group">
            <label class="form-label block text-xs font-medium text-gray-700">Heures</label>
            <input
              v-model.number="form.hours"
              type="number"
              step="0.25"
              min="0"
              max="24"
              class="form-input w-full px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              placeholder="0.00"
              @input="calculateTimeFromHours"
            />
          </div>
          <div class="form-group">
            <label class="form-label block text-xs font-medium text-gray-700">Horaires</label>
            <div class="time-inputs flex items-center gap-2">
              <input
                v-model="form.start_time"
                type="time"
                class="form-input flex-1 px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                @change="calculateHoursFromTime"
              />
              <span class="text-gray-400">-</span>
              <input
                v-model="form.end_time"
                type="time"
                class="form-input flex-1 px-2 py-1 text-xs border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                @change="calculateHoursFromTime"
              />
            </div>
          </div>
          <!-- <div class="form-group">
            <label class="form-label block text-xs font-medium text-gray-700">Montant</label>
            <input
              v-model="form.total"
              type="text"
              class="form-input w-full px-2 py-1 text-xs border border-gray-300 bg-gray-100 rounded-md cursor-not-allowed"
              readonly
            />
          </div>-->
          <!-- <div class="form-group">
            <label class="flex items-center">
              <input
                v-model="form.is_billable"
                type="checkbox"
                class="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <span class="ml-1 text-xs text-gray-700">Facturable</span>
            </label>
          </div> -->
          <div class="form-actions flex justify-end gap-2">
            <button type="submit" class="save-btn flex items-center px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all" :disabled="saving">
              <Save class="w-4 h-4 mr-1" />
              {{ saving ? 'Sauvegarde...' : 'Sauver' }}
            </button>
            <button type="button" @click="cancelEditing" class="cancel-btn flex items-center px-3 py-1 text-xs font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-all">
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
  /* import { Trash2 } from 'lucide-vue-next' */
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
      console.log('Saving entry:', form)
      emit('update', form as TimesheetEntry)
      isEditing.value = false
    } catch (error) {
      console.error('Error saving entry in cell:', error)
    } finally {
      saving.value = false
    }
  }
  
  /* const deleteEntryCell = () => {
    if (props.entry?.id && confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      emit('delete', props.entry.id)
    }
  } */
  
  const formatTime = (time: string) => time ? time.slice(0, 5) : ''
  const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
  </script>
  
  <style scoped>
  .timesheet-cell {
    min-height: 100px;
    padding: 0.5rem;
    border: 1px solid #e5e7eb;
    background-color: white;
    border-radius: 0.5rem;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
  }
  
  .entry-display {
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: space-between;
    align-items: center;
  }
  
  .entry-summary {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    text-align: center;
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
    gap: 0.25rem;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  .entry-actions:hover {
    opacity: 1;
  }
  
  .edit-btn,
  .delete-btn {
    padding: 0.25rem;
    border-radius: 9999px;
    transition: all 0.2s ease;
  }
  
  .edit-btn:hover {
    background-color: #dbeafe;
  }
  
  .delete-btn:hover {
    background-color: #fee2e2;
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
    padding: 0.25rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: #374151;
    background-color: #f9fafb;
    border-radius: 0.5rem;
    transition: all 0.2s ease;
  }
  
  .add-entry-btn:hover {
    background-color: #dbeafe;
    color: #2563eb;
  }
  
  .entry-form {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.5rem;
    background-color: #f9fafb;
    border-radius: 0.5rem;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
  }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .form-label {
    font-size: 0.75rem;
    font-weight: 500;
    color: #374151;
  }
  
  .form-input {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 0.25rem;
    transition: all 0.2s ease;
  }
  
  .form-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  }
  
  .time-inputs {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .form-checkbox {
    height: 1rem;
    width: 1rem;
    color: #2563eb;
    border-color: #d1d5db;
    border-radius: 0.25rem;
  }
  
  .form-checkbox:focus {
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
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
    font-size: 0.75rem;
    font-weight: 600;
    color: white;
    background-color: #3b82f6;
    border-radius: 0.5rem;
    transition: background-color 0.2s ease;
  }
  
  .save-btn:hover {
    background-color: #2563eb;
  }
  
  .save-btn:disabled {
    opacity: 0.6;
  }
  
  .cancel-btn {
    display: flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #374151;
    background-color: #e5e7eb;
    border-radius: 0.5rem;
    transition: background-color 0.2s ease;
  }
  
  .cancel-btn:hover {
    background-color: #d1d5db;
  }
  </style>