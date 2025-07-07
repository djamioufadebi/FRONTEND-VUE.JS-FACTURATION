<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="client_id" class="block text-sm font-medium text-gray-700">Client</label>
        <select v-model="localTimesheet.client_id" id="client_id" class="form-input w-full mt-1" required @change="emitUpdate">
          <option value="">Sélectionner un client</option>
          <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
        </select>
      </div>
      <div>
        <label for="date" class="block text-sm font-medium text-gray-700">Date</label>
        <input v-model="localTimesheet.date" type="date" id="date" class="form-input w-full mt-1" required @change="emitUpdate" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="hours" class="block text-sm font-medium text-gray-700">Heures Totales</label>
        <input v-model.number="localTimesheet.hours" type="number" step="0.25" id="hours" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <input v-model="localTimesheet.description" type="text" id="description" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="global_comment" class="block text-sm font-medium text-gray-700">Commentaire Global</label>
        <textarea v-model="localTimesheet.global_comment" id="global_comment" class="form-input w-full mt-1" rows="3" @change="emitUpdate"></textarea>
      </div>
      <div>
        <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
        <select v-model="localTimesheet.status" id="status" class="form-input w-full mt-1" @change="emitUpdate">
          <option value="draft">Brouillon</option>
          <option value="pending">En attente</option>
          <option value="submitted">Soumis</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
        </select>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="project_name" class="block text-sm font-medium text-gray-700">Nom du Projet</label>
        <input v-model="localTimesheet.project_name" type="text" id="project_name" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
      <div class="flex items-center">
        <input v-model="localTimesheet.is_billable" type="checkbox" id="is_billable" class="form-checkbox h-5 w-5 text-primary-600 focus:ring-primary-500" @change="emitUpdate">
        <label for="is_billable" class="ml-2 text-sm font-medium text-gray-700">Facturable</label>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="start_time" class="block text-sm font-medium text-gray-700">Heure de Début</label>
        <input v-model="localTimesheet.start_time" type="time" id="start_time" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
      <div>
        <label for="end_time" class="block text-sm font-medium text-gray-700">Heure de Fin</label>
        <input v-model="localTimesheet.end_time" type="time" id="end_time" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="week_start" class="block text-sm font-medium text-gray-700">Début de Semaine</label>
        <input v-model="localTimesheet.week_start" type="date" id="week_start" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
      <div>
        <label for="week_end" class="block text-sm font-medium text-gray-700">Fin de Semaine</label>
        <input v-model="localTimesheet.week_end" type="date" id="week_end" class="form-input w-full mt-1" @change="emitUpdate" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import { useClientStore } from '../../stores/clients_old'

const props = defineProps<{
  timesheet: {
    client_id: string
    date: string
    hours: number
    description: string
    global_comment: string
    status: string
    project_name: string
    start_time: string
    end_time: string
    week_start: string
    week_end: string
    is_billable: boolean
  }
}>()

const emit = defineEmits(['update:timesheet'])

const clientStore = useClientStore()
const clients = computed(() => clientStore.clients)

const localTimesheet = reactive({ ...props.timesheet })

watch(localTimesheet, (newVal) => {
  console.log('localTimesheet mis à jour dans TimesheetForm:', newVal)
  emit('update:timesheet', { ...newVal })
}, { deep: true })

const emitUpdate = () => {
  console.log('Émission manuelle de localTimesheet:', localTimesheet)
  emit('update:timesheet', { ...localTimesheet })
}

watch(() => props.timesheet, (newProps) => {
  Object.assign(localTimesheet, newProps)
  console.log('Props timesheet mis à jour, synchronisé avec localTimesheet:', localTimesheet)
}, { immediate: true, deep: true })
</script>