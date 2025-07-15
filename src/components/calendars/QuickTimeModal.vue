<template>
  <div v-if="visible" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('close')"></div>
      <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">Ajouter du temps</h3>
              <form @submit.prevent="handleAddTime" class="space-y-4">
                <div>
                  <label class="form-label">Client *</label>
                  <select v-model="form.client_id" required class="form-input" :disabled="loading">
                    <option value="">Sélectionner un client</option>
                    <option v-for="client in clients" :key="client.id" :value="client.id.toString()">
                      {{ client.name }}
                    </option>
                  </select>
                </div>
                <div>
                  <label class="form-label">Date *</label>
                  <input v-model="form.date" type="date" required class="form-input" :disabled="loading" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="form-label">Heure de début</label>
                    <input v-model="form.startTime" type="time" class="form-input" :disabled="loading" @input="calculateHours" />
                  </div>
                  <div>
                    <label class="form-label">Heure de fin</label>
                    <input v-model="form.endTime" type="time" class="form-input" :disabled="loading" @input="calculateHours" />
                  </div>
                </div>
                <div>
                  <label class="form-label">Heures *</label>
                  <input
                    v-model.number="form.hours"
                    type="number"
                    min="0"
                    step="0.25"
                    required
                    class="form-input"
                    placeholder="0.0"
                    @input="calculateTotal"
                    :disabled="loading"
                  />
                </div>
                <div>
                  <label class="form-label">Taux horaire *</label>
                  <div class="relative">
                    <input
                      v-model.number="form.hourly_rate"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      class="pl-8 form-input"
                      placeholder="75.00"
                      @input="calculateTotal"
                      :disabled="loading"
                    />
                  </div>
                </div>
                <div>
                  <label class="form-label">Description *</label>
                  <textarea
                    v-model="form.description"
                    required
                    rows="3"
                    class="form-input"
                    placeholder="Description du travail effectué..."
                    :disabled="loading"
                  ></textarea>
                </div>
                <div>
                  <label class="form-label">Projet</label>
                  <input
                    v-model="form.project_name"
                    type="text"
                    class="form-input"
                    placeholder="Nom du projet (optionnel)"
                    :disabled="loading"
                  />
                </div>
                <div class="flex items-center">
                  <input
                    v-model="form.is_billable"
                    type="checkbox"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    :disabled="loading"
                  />
                  <label class="ml-2 text-sm text-gray-900 dark:text-white">Temps facturable</label>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                  <div class="text-sm text-gray-600 dark:text-gray-400">Total estimé:</div>
                  <div class="text-lg font-bold text-gray-900 dark:text-white">
                    {{ (form.total || 0) }} CAD
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            type="submit"
            form="quick-time-form"
            :disabled="loading || !form.client_id || form.hours <= 0 || form.hourly_rate <= 0"
            class="btn-primary mr-3"
          >
            <span v-if="loading">Ajout...</span>
            <span v-else>Ajouter</span>
          </button>
          <button type="button" @click="$emit('close')" :disabled="loading" class="btn-secondary">Annuler</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch } from 'vue'
/* import { formatCurrency } from '../../utils/utils' */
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
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    props.form.hours = Math.max(0, Math.round(duration * 4) / 4)
  }
}

const calculateTotal = () => {
  props.form.total = props.form.hours * props.form.hourly_rate
}

const handleAddTime = () => {
  emit('add-time', props.form)
}

watch(() => [props.form.startTime, props.form.endTime], calculateHours)
watch(() => [props.form.hours, props.form.hourly_rate], calculateTotal)
</script>