<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Détails supplémentaires</h3>
    </div>
    <div class="card-body space-y-4">
      <div>
        <h4 class="text-sm font-medium text-gray-700">Utilisateur</h4>
        <p class="text-sm text-gray-900">{{ user?.first_name }} {{ user?.last_name }} ({{ user?.email }})</p>
      </div>
      <div>
        <h4 class="text-sm font-medium text-gray-700">Client</h4>
        <p class="text-sm text-gray-900">{{ getClientName(timesheet.client_id) }}</p>
      </div>
      <div>
        <h4 class="text-sm font-medium text-gray-700">Historique</h4>
        <p v-if="timesheet.updated_at" class="text-sm text-gray-600">Dernière modification : {{ formatDate(timesheet.updated_at) }}</p>
        <p v-else class="text-sm text-gray-600">Aucune modification enregistrée</p>
      </div>
      <div>
        <h4 class="text-sm font-medium text-gray-700">Notes</h4>
        <textarea v-model="notes" rows="3" class="form-input text-sm w-full" placeholder="Ajouter des notes..."></textarea>
        <button @click="saveNotes" class="mt-2 btn-secondary">Enregistrer les notes</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps, computed } from 'vue'

defineProps<{
  timesheet: { notes?: string } 
  clients: any[]
  user: { first_name?: string; last_name?: string; email?: string } | null
  formatDate: (dateString: string) => string
  getClientName: (clientId: number) => string
}>()

const notes = ref(props.timesheet.notes || '')


const saveNotes = () => {
  console.log('Notes sauvegardées:', notes.value)
}
</script> -->

<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Détails supplémentaires</h3>
    </div>
    <div class="card-body space-y-4">
      <div>
        <h4 class="text-sm font-medium text-gray-700">Utilisateur</h4>
        <p class="text-sm text-gray-900">{{ user?.first_name }} {{ user?.last_name }} ({{ user?.email }})</p>
      </div>
      <div>
        <h4 class="text-sm font-medium text-gray-700">Client</h4>
        <p class="text-sm text-gray-900">{{ getClientName(timesheet.client_id) }}</p>
      </div>
      <div>
        <h4 class="text-sm font-medium text-gray-700">Historique</h4>
        <p v-if="timesheet.updated_at" class="text-sm text-gray-600">Dernière modification : {{ formatDate(timesheet.updated_at) }}</p>
        <p v-else class="text-sm text-gray-600">Aucune modification enregistrée</p>
      </div>
      <div>
        <h4 class="text-sm font-medium text-gray-700">Notes</h4>
        <textarea v-model="notes" rows="3" class="form-input text-sm w-full" placeholder="Ajouter des notes..."></textarea>
        <button @click="saveNotes" class="mt-2 btn-secondary">Enregistrer les notes</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps } from 'vue'

const props = defineProps<{
  timesheet: { notes?: string; client_id?: number; updated_at?: string }
  clients: any[]
  user: { first_name?: string; last_name?: string; email?: string } | null
  formatDate: (dateString: string) => string
  getClientName: (clientId: number) => string
}>()

const notes = ref(props.timesheet.notes || '')

const saveNotes = () => {
  console.log('Notes sauvegardées:', notes.value)
  // Implémentez l'appel API ici, ex. : timesheetStore.updateTimesheet(props.timesheet.id, { notes: notes.value })
}

/* onMounted(() => {
  console.log('Props dans TimesheetDetailsPanel:', props)
}) */
</script>
