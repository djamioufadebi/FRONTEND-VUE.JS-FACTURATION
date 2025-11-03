<template>
  <div
    class="timesheet-cell relative min-h-[40px] p-1 border border-gray-200 bg-white rounded hover:bg-gray-50 transition-all duration-200 dark:bg-gray-800 dark:border-gray-600"
  >
    <!-- MODE AFFICHAGE -->
    <div
      v-if="!isEditing"
      class="entry-display flex items-center justify-center h-full cursor-pointer"
      @click="startEditing"
    >
      <span
        class="text-xs font-medium text-blue-600 dark:text-blue-400"
      >
        {{ (entry?.hours ?? 0) }}h
      </span>

      <span
        v-if="isInvoiced && (entry?.hours ?? 0) > 0"
        class="ml-1 text-xs text-gray-400 dark:text-gray-500"
      >
        (Facturé)
      </span>
    </div>

    <!-- MODE EDITION -->
    <div
      v-else
      class="entry-form p-1 bg-gray-50 rounded space-y-1 dark:bg-gray-700"
    >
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
          :disabled="isUpdating || isSubmitting"
        />
      </div>

      <div
        v-if="isUpdating || isSubmitting"
        class="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-50 rounded"
      >
        <div
          class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'
import type { TimesheetEntry } from '../../stores/timesheets'

interface Props {
  date: string
  clientId: number | null
  entry?: TimesheetEntry | null
  timesheetId: number
  hourlyRate?: number
  isInvoiced?: boolean
}
const props = defineProps<Props>()
const emit = defineEmits(['entry-updated'])

const timesheetStore = useTimesheetStore()
const toastStore = useToastStore()

const isEditing = ref(false)
const isUpdating = ref(false)
const isSubmitting = ref(false)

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
  timesheet_id: props.timesheetId,
})

/**
 * Sync local form quand la prop entry change
 */
watch(
  () => props.entry,
  newEntry => {
    if (newEntry) {
      Object.assign(form, {
        ...newEntry,
        total:
          (Number(newEntry.hours) || 0) *
          (Number(newEntry.hourly_rate || props.hourlyRate) || 0),
        id: newEntry.id,
        timesheet_id: props.timesheetId,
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
        timesheet_id: props.timesheetId,
      })
    }
  },
  { immediate: true }
)

const calculateTotal = () => {
  form.total =
    (Number(form.hours) || 0) *
    (Number(form.hourly_rate || props.hourlyRate) || 0)
}

/**
 * Autoriser édition même si invoiced
 * On affiche juste une info pour rappeler que la facture doit être mise à jour
 */
const startEditing = () => {
  if (props.isInvoiced) {
    toastStore.showToast(
      'Cette entrée est déjà facturée. Pense à mettre à jour la facture après modification.',
      'info'
    )
  }

  isEditing.value = true
  isSubmitting.value = false
}

const handleUpdate = async () => {
  if (isSubmitting.value) {
    return
  }

  const hoursNum = Number(form.hours ?? 0)

  if (!form.client_id || hoursNum < 0 || hoursNum > 24) {
    toastStore.showToast(
      'Données invalides : veuillez vérifier les heures (0-24) et le client',
      'error'
    )
    isEditing.value = false
    return
  }

  calculateTotal()
  isSubmitting.value = true
  isUpdating.value = true

  try {
    const payload: TimesheetEntry = {
      client_id: Number(form.client_id),
      date: form.date || props.date,
      hours: hoursNum,
      hourly_rate: Number(form.hourly_rate) || 0,
      total: Number(form.total) || 0,
      is_billable: Boolean(form.is_billable),
      status: form.status || 'draft',
      start_time: form.start_time || '09:00',
      end_time: form.end_time || '17:00',
      id: form.id,
      timesheet_id: Number(form.timesheet_id),
    }

    const response = await timesheetStore.saveEntry(payload)

    if (response) {
      emit('entry-updated', response)

      toastStore.showToast(
        props.isInvoiced
          ? 'Entrée mise à jour. Mets aussi à jour la facture.'
          : 'Entrée mise à jour avec succès !',
        'success'
      )

      isEditing.value = false
    } else {
      toastStore.showToast(
        "Erreur lors de la mise à jour de l'entrée",
        'error'
      )
    }
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message ||
      "Erreur lors de la mise à jour de l'entrée"
    toastStore.showToast(errorMessage, 'error')
    console.error(
      "Erreur lors de la mise à jour de l'entrée:",
      error
    )
  } finally {
    setTimeout(() => {
      isSubmitting.value = false
      isUpdating.value = false
    }, 400)
  }
}
</script>

<style scoped>
.timesheet-cell {
  @apply min-h-[40px] flex items-center justify-center relative;
}

.entry-display {
  @apply w-full h-full flex items-center justify-center;
}

.entry-form {
  @apply w-full;
}
</style>
