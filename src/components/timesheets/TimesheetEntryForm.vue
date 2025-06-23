<template>
  <div class="bg-white p-4 rounded-lg shadow border mb-4">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div>
        <label :for="'date_' + index" class="block text-sm font-medium text-gray-700">Date</label>
        <input v-model="entry.date" :id="'date_' + index" type="date" class="form-input w-full mt-1" required />
      </div>
      <div>
        <label :for="'project_' + index" class="block text-sm font-medium text-gray-700">Projet</label>
        <input v-model="entry.project_name" :id="'project_' + index" type="text" class="form-input w-full mt-1" />
      </div>
      <div>
        <label :for="'hours_' + index" class="block text-sm font-medium text-gray-700">Heures</label>
        <input v-model.number="entry.hours" :id="'hours_' + index" type="number" step="0.25" class="form-input w-full mt-1" required />
      </div>
      <div class="flex items-end gap-2">
        <button @click="$emit('remove-entry', index)" type="button" class="btn-secondary mt-6">Supprimer</button>
      </div>
    </div>
    <div class="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <label :for="'description_' + index" class="block text-sm font-medium text-gray-700">Description</label>
        <textarea v-model="entry.description" :id="'description_' + index" class="form-input w-full mt-1" rows="2"></textarea>
      </div>
      <div>
        <label :for="'hourly_rate_' + index" class="block text-sm font-medium text-gray-700">Taux Horaire</label>
        <input v-model.number="entry.hourly_rate" :id="'hourly_rate_' + index" type="number" step="0.01" class="form-input w-full mt-1" />
      </div>
      <div>
        <label :for="'total_' + index" class="block text-sm font-medium text-gray-700">Total</label>
        <input v-model.number="entry.total" :id="'total_' + index" type="number" step="0.01" class="form-input w-full mt-1" readonly />
      </div>
    </div>
    <div class="mt-2 flex items-center gap-4">
      <div class="flex items-center">
        <input v-model="entry.is_billable" type="checkbox" :id="'is_billable_' + index" class="form-checkbox h-5 w-5 text-primary-600 focus:ring-primary-500">
        <label :for="'is_billable_' + index" class="ml-2 text-sm font-medium text-gray-700">Facturable</label>
      </div>
      <div>
        <label :for="'status_' + index" class="block text-sm font-medium text-gray-700">Statut</label>
        <select v-model="entry.status" :id="'status_' + index" class="form-input w-full mt-1">
          <option value="draft">Brouillon</option>
          <option value="pending">En attente</option>
          <option value="submitted">Soumis</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
        </select>
      </div>
    </div>
    <div class="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label :for="'start_time_' + index" class="block text-sm font-medium text-gray-700">Heure de Début</label>
        <input v-model="entry.start_time" :id="'start_time_' + index" type="time" class="form-input w-full mt-1" />
      </div>
      <div>
        <label :for="'end_time_' + index" class="block text-sm font-medium text-gray-700">Heure de Fin</label>
        <input v-model="entry.end_time" :id="'end_time_' + index" type="time" class="form-input w-full mt-1" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { defineProps, defineEmits } from 'vue'

const props = defineProps<{
  index: number
  entry: {
    date: string
    project_name: string
    description: string
    hours: number
    hourly_rate: number
    total: number
    is_billable: boolean
    status: string
    start_time: string
    end_time: string
  }
}>()

const emit = defineEmits(['remove-entry'])

const entry = reactive({
  ...props.entry,
  hourly_rate: props.entry.hourly_rate || 50.0,
  total: props.entry.total || (props.entry.hours * (props.entry.hourly_rate || 50.0))
})

watch(() => [entry.hours, entry.hourly_rate], () => {
  entry.total = entry.hours * entry.hourly_rate
})
</script>

<style scoped>
.form-input {
  @apply border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500;
}
.form-checkbox {
  @apply border-gray-300 rounded text-primary-600 focus:ring-primary-500;
}
.btn-secondary {
  @apply inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500;
}
</style>