<template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label class="form-label">Rechercher</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Numéro, client..."
              class="pl-10 form-input"
              @input="debounceSearch"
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
      </div>

      <div class="border-t border-gray-200 pt-4">
        <button
          @click="isAdvancedOpen = !isAdvancedOpen"
          class="md:hidden w-full text-left text-sm font-medium text-primary-600 mb-4 flex items-center"
        >
          Filtres avancés
          <svg :class="['ml-2 h-5 w-5', isAdvancedOpen ? 'rotate-180' : '']" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
          </svg>
        </button>
        <div :class="['grid grid-cols-1 md:grid-cols-4 gap-4', { hidden: !isAdvancedOpen && !isLargeScreen }]">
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
          <div v-if="isAdmin">
            <label class="form-label">Utilisateur</label>
            <select v-model="userId" class="form-input" :disabled="!isAdmin">
              <option value="">Tous les utilisateurs</option>
              <option v-for="user in users" :key="user.id" :value="user.id">
                {{ user.name }}
              </option>
            </select>
          </div>
          <div>
            <button @click="resetFilters" class="btn-secondary mt-4">Réinitialiser</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, computed, onMounted, watch } from 'vue'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import { useAuthStore } from '../../stores/auth'
import { debounce } from 'lodash'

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

const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false
  const roles = authStore.getUserRoles.values
    console.log('Roles disponibles dans isAdmin:', roles)
  return Array.isArray(roles) && roles.includes('admin')
})

const isLargeScreen = ref(window.innerWidth >= 768)
const isAdvancedOpen = ref(false)

onMounted(() => {
  const handleResize = () => (isLargeScreen.value = window.innerWidth >= 768)
  window.addEventListener('resize', handleResize)
  fetchData()
})

const debounceSearch = debounce((e: Event) => {
  emit('update:search-query', (e.target as HTMLInputElement).value)
}, 300)

const resetFilters = () => {
    searchQuery.value = '';
    periodFilter.value = '';
    statusFilter.value = '';

    dateFrom.value = null;
    dueDate.value = null;
    userId.value = null;
    clientId.value = null;

  };

watch(
  [statusFilter, periodFilter, clientId, dateFrom, dueDate, userId],
  ([newStatus, newPeriod, newClient, newDateFrom, newDueDate, newUser]) => {
    emit('update:status-filter', newStatus)
    emit('update:period-filter', newPeriod)
    emit('update:client-id', newClient)
    emit('update:date-from', newDateFrom)
    emit('update:due-date', newDueDate)
    emit('update:user-id', newUser)
  },
  { deep: true }
)

const clients = ref<{ id: number; name: string }[]>([])
const users = ref<{ id: number; name: string }[]>([])

const fetchData = async () => {
  try {
    const clientResponse = await fetch('/clients', {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    if (clientResponse.ok) {
      const data = await clientResponse.json()
      clients.value = Array.isArray(data) ? data : data.data || []
    }

    if (isAdmin.value) {
      const userResponse = await fetch('/users', {
        headers: { Authorization: `Bearer ${authStore.token}` }
      })
      if (userResponse.ok) {
        const data = await userResponse.json()
        users.value = Array.isArray(data) ? data : data.data || []
      }
    }
  } catch (error) {
    console.error('Erreur lors du chargement des données:', error)
  }
}
</script>
