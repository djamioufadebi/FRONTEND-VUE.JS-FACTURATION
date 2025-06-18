<template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="form-label">Rechercher</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Numéro de facture, client..."
              class="pl-10 form-input"
            />
          </div>
        </div>
        <div>
          <label class="form-label">Statut</label>
          <select v-model="statusFilter" class="form-input">
            <option value="">Tous les statuts</option>
            <option value="draft">Brouillon</option>
            <option value="sent">Envoyée</option>
            <option value="paid">Payée</option>
            <option value="overdue">Échue</option>
          </select>
        </div>
        <div>
          <label class="form-label">Période</label>
          <select v-model="periodFilter" class="form-input">
            <option value="">Toutes les périodes</option>
            <option value="this_month">Ce mois</option>
            <option value="last_month">Mois dernier</option>
            <option value="this_year">Cette année</option>
          </select>
        </div>
        <div>
          <label class="form-label">Client</label>
          <select v-model="clientId" class="form-input">
            <option value="">Tous les clients</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">
              {{ client.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="form-label">Date de début</label>
          <input v-model="dateFrom" type="date" class="form-input" />
        </div>
        <div>
          <label class="form-label">Date d'échéance</label>
          <input v-model="dueDate" type="date" class="form-input" />
        </div>
        <div>
          <label class="form-label">Utilisateur</label>
          <select v-model="userId" class="form-input" :disabled="!isAdmin">
            <option value="">Tous les utilisateurs</option>
            <option v-for="user in users" :key="user.id" :value="user.id">
              {{ user.name }}
            </option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, computed, watch } from 'vue'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import { useAuthStore } from '../../stores/auth'

const props = defineProps<{
  searchQuery: string
  statusFilter: string
  periodFilter: string
  clientId: number | null
  dateFrom: string | null
  dueDate: string | null
  userId: number | null
}>()

const emit = defineEmits(['update:search-query', 'update:status-filter', 'update:period-filter', 'update:client-id', 'update:date-from', 'update:due-date', 'update:user-id'])

const searchQuery = ref(props.searchQuery)
const statusFilter = ref(props.statusFilter)
const periodFilter = ref(props.periodFilter)
const clientId = ref(props.clientId)
const dateFrom = ref(props.dateFrom)
const dueDate = ref(props.dueDate)
const userId = ref(props.userId)

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.user?.role === 'admin')

// Simuler des données (remplacez par un store ou une API)
const clients = ref([{ id: 1, name: 'Client 1' }, { id: 2, name: 'Client 2' }])
const users = ref([{ id: 1, name: 'User 1' }, { id: 2, name: 'User 2' }])

watch(
  [searchQuery, statusFilter, periodFilter, clientId, dateFrom, dueDate, userId],
  (
    [
      newSearch,
      newStatus,
      newPeriod,
      newClient,
      newDateFrom,
      newDueDate,
      newUser
    ]: [
      string,
      string,
      string,
      number | null,
      string | null,
      string | null,
      number | null
    ]
  ) => {
    emit('update:search-query', newSearch)
    emit('update:status-filter', newStatus)
    emit('update:period-filter', newPeriod)
    emit('update:client-id', newClient)
    emit('update:date-from', newDateFrom)
    emit('update:due-date', newDueDate)
    emit('update:user-id', newUser)
  }
)
</script>