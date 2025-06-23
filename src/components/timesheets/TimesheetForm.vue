<template>
  <div class="space-y-6">
    <!-- Client et Date -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="client_id" class="block text-sm font-medium text-gray-700">Client</label>
        <select v-model="timesheet.client_id" id="client_id" class="form-input w-full mt-1" required>
          <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
        </select>
      </div>
      <div>
        <label for="date" class="block text-sm font-medium text-gray-700">Date</label>
        <input v-model="timesheet.date" type="date" id="date" class="form-input w-full mt-1" required />
      </div>
    </div>

    <!-- Heures et Description -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="hours" class="block text-sm font-medium text-gray-700">Heures Totales</label>
        <input v-model.number="timesheet.hours" type="number" step="0.25" id="hours" class="form-input w-full mt-1" />
      </div>
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <input v-model="timesheet.description" type="text" id="description" class="form-input w-full mt-1" />
      </div>
    </div>

    <!-- Global Comment et Status -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="global_comment" class="block text-sm font-medium text-gray-700">Commentaire Global</label>
        <textarea v-model="timesheet.global_comment" id="global_comment" class="form-input w-full mt-1" rows="3"></textarea>
      </div>
      <div>
        <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
        <select v-model="timesheet.status" id="status" class="form-input w-full mt-1">
          <option value="draft">Brouillon</option>
          <option value="pending">En attente</option>
          <option value="submitted">Soumis</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
        </select>
      </div>
    </div>

    <!-- Project Name et Billable -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="project_name" class="block text-sm font-medium text-gray-700">Nom du Projet</label>
        <input v-model="timesheet.project_name" type="text" id="project_name" class="form-input w-full mt-1" />
      </div>
      <div class="flex items-center">
        <input v-model="timesheet.is_billable" type="checkbox" id="is_billable" class="form-checkbox h-5 w-5 text-primary-600 focus:ring-primary-500">
        <label for="is_billable" class="ml-2 text-sm font-medium text-gray-700">Facturable</label>
      </div>
    </div>

    <!-- Start Time et End Time -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="start_time" class="block text-sm font-medium text-gray-700">Heure de Début</label>
        <input v-model="timesheet.start_time" type="time" id="start_time" class="form-input w-full mt-1" />
      </div>
      <div>
        <label for="end_time" class="block text-sm font-medium text-gray-700">Heure de Fin</label>
        <input v-model="timesheet.end_time" type="time" id="end_time" class="form-input w-full mt-1" />
      </div>
    </div>

    <!-- Week Start et Week End -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="week_start" class="block text-sm font-medium text-gray-700">Début de Semaine</label>
        <input v-model="timesheet.week_start" type="date" id="week_start" class="form-input w-full mt-1" />
      </div>
      <div>
        <label for="week_end" class="block text-sm font-medium text-gray-700">Fin de Semaine</label>
        <input v-model="timesheet.week_end" type="date" id="week_end" class="form-input w-full mt-1" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useClientStore } from '../../stores/clients'

const clientStore = useClientStore()
const clients = computed(() => clientStore.clients)

const timesheet = reactive({
  client_id: '',
  date: '',
  hours: 0,
  description: '',
  global_comment: '',
  status: 'draft',
  project_name: '',
  start_time: '',
  end_time: '',
  week_start: '',
  week_end: '',
  is_billable: true
})

defineEmits(['update:timesheet'])
</script>

<style scoped>
.form-input {
  @apply border-gray-300 rounded-md shadow-sm focus:border-primary-500 focus:ring-primary-500;
}
.form-checkbox {
  @apply border-gray-300 rounded text-primary-600 focus:ring-primary-500;
}
</style>