<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-labelledby="modal-title" aria-modal="true">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('close')" aria-hidden="true"></div>
      <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full">
        <div class="bg-white dark:bg-gray-800 px-6 pt-6 pb-4 sm:p-8">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <h3 id="modal-title" class="text-xl font-semibold text-gray-900 dark:text-white mb-6">Ajouter du temps</h3>
              <form id="form" @submit.prevent="$emit('add-time')"  class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label for="client_id" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Client *</label>
                    <select
                      id="client_id"
                      v-model="form.client_id"
                      required
                      class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                      :disabled="loading"
                    >
                      <option value="">Sélectionner un client</option>
                      <option v-for="client in clients" :key="client.id" :value="client.id.toString()">
                        {{ client.name }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label for="date" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date *</label>
                    <input
                      id="date"
                      v-model="form.date"
                      type="date"
                      required
                      class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                      :disabled="loading"
                    />
                  </div>
                  <div>
                    <label for="startTime" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Heure de début</label>
                    <input
                      id="startTime"
                      v-model="form.startTime"
                      type="time"
                      class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                      :disabled="loading"
                      @input="calculateHours"
                    />
                  </div>
                  <div>
                    <label for="endTime" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Heure de fin</label>
                    <input
                      id="endTime"
                      v-model="form.endTime"
                      type="time"
                      class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                      :disabled="loading"
                      @input="calculateHours"
                    />
                  </div>
                  <div>
                    <label for="hours" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Heures *</label>
                    <input
                      id="hours"
                      v-model.number="form.hours"
                      type="number"
                      min="0"
                      step="0.25"
                      required
                      class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                      placeholder="0.0"
                      @input="calculateTotal"
                      :disabled="loading"
                    />
                  </div>
                  <div>
                    <label for="hourly_rate" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Taux horaire *</label>
                    <input
                      id="hourly_rate"
                      v-model.number="form.hourly_rate"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                      placeholder="75.00"
                      @input="calculateTotal"
                      :disabled="loading"
                    />
                  </div>
                </div>
                <div>
                  <label for="description" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                  <textarea
                    id="description"
                    v-model="form.description"
                    required
                    rows="3"
                    class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                    placeholder="Description du travail effectué..."
                    :disabled="loading"
                  ></textarea>
                </div>
                <div>
                  <label for="project_name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Projet</label>
                  <input
                    id="project_name"
                    v-model="form.project_name"
                    type="text"
                    class="w-full form-input rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 dark:disabled:bg-gray-700"
                    placeholder="Nom du projet (optionnel)"
                    :disabled="loading"
                  />
                </div>
                <div class="flex items-center">
                  <input
                    id="is_billable"
                    v-model="form.is_billable"
                    type="checkbox"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    :disabled="loading"
                  />
                  <label for="is_billable" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Temps facturable</label>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                  <p class="text-sm text-gray-600 dark:text-gray-400">Total estimé :</p>
                  <p class="text-lg font-bold text-gray-900 dark:text-white">{{ (form.total || 0).toFixed(2) }} CAD</p>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-700 px-6 py-4 sm:px-8 sm:flex sm:flex-row-reverse">
          <button
            type="submit"
            form="quick-time-form"
            :disabled="loading || !isFormValid"
            class="w-full sm:w-auto btn-primary px-6 py-2 mr-3"
          >
            <span v-if="loading">Ajout...</span>
            <span v-else>Ajouter</span>
          </button>
          <button type="button" @click="$emit('close')" :disabled="loading" class="w-full sm:w-auto btn-secondary px-6 py-2 me-3">Annuler</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Client } from '../../stores/clients'

const props = defineProps<{
  visible: boolean
  clients: Client[]
  form: {
    client_id: string
    date: string
    startTime?: string
    endTime?: string
    hours: number
    hourly_rate: number
    description: string
    project_name: string
    is_billable: boolean
    total?: number
  }
  loading: boolean
}>()
const emit = defineEmits(['close', 'add-time'])

const calculateHours = () => {
  if (props.form.startTime && props.form.endTime) {
    const start = new Date(`2000-01-01T${props.form.startTime}`)
    const end = new Date(`2000-01-01T${props.form.endTime}`)
    if (end < start) {
      console.warn('Heure de fin antérieure à l\'heure de début, ajustement annulé.')
      return
    }
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    props.form.hours = Math.max(0, Math.round(duration * 4) / 4)
  }
}

const calculateTotal = () => {
  props.form.total = props.form.hours * props.form.hourly_rate
}

const isFormValid = computed(() => {
  return (
    props.form.client_id &&
    props.form.date &&
    props.form.hours > 0 &&
    props.form.hourly_rate > 0 &&
    props.form.description.trim().length > 0
  )
})
</script>

<style scoped>
.form-input {
  @apply w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2;
}
.btn-primary {
  @apply bg-primary-600 text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-gray-400 disabled:cursor-not-allowed;
}
.btn-secondary {
  @apply bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:bg-gray-400 disabled:cursor-not-allowed;
}
</style>