<template>
  <div class="space-y-6 mt-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Clients</h1>
        <p class="text-gray-600">Gérez vos clients et leurs informations</p>
      </div>
      <router-link to="/clients/create" class="btn-primary">
        <PlusIcon class="h-5 w-5 mr-2" />
        Ajouter
      </router-link>
    </div>
    <!-- Filters -->
    <ClientFilters v-model:search-query="searchQuery" v-model:status-filter="statusFilter" v-model:date-filter="dateFilter" v-model:hourly-rate-filter="hourlyRateFilter" />
    <!-- Clients Table -->
    <div class="card">
      <div class="card-header flex items-center justify-between flex-wrap gap-4">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des clients ({{ filteredClients.length }})
        </h3>
      </div>
      <ClientTable :filtered-clients="filteredClients" :loading="clientStore.loading" :error="clientStore.error" @delete="deleteClient" />
    </div>
    <!-- Error Message -->
    <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
      <p class="text-sm text-red-600">{{ clientStore.error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useClientStore } from '../../stores/clients'
import type { Client } from '../../types'
import { debounce } from 'lodash'
import { PlusIcon } from '@heroicons/vue/24/outline'
import ClientFilters from '../../components/clients/ClientFilters.vue'
import ClientTable from '../../components/clients/ClientTable.vue'

const clientStore = useClientStore()
const searchQuery = ref('')
const statusFilter = ref('')
const dateFilter = ref('')
const hourlyRateFilter = ref<number | null>(null)

const debounceSearch = debounce(() => {
  // À adapter si les filtres sont gérés côté serveur
}, 300)

const filteredClients = computed(() => {
  let clients = clientStore.clients || []

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    clients = clients.filter(client =>
      (client.name && client.name.toLowerCase().includes(query)) ||
      (client.email && client.email.toLowerCase().includes(query)) ||
      (client.phone && client.phone.toLowerCase().includes(query)) ||
      (client.address && client.address.toLowerCase().includes(query))
    )
  }

  if (statusFilter.value) {
    clients = clients.filter(client => client.status === statusFilter.value)
  }

  if (dateFilter.value) {
    const filterDate = new Date(dateFilter.value).toISOString().split('T')[0]
    clients = clients.filter(client => {
      const clientDate = new Date(client.created_at || '').toISOString().split('T')[0]
      return clientDate === filterDate
    })
  }

  if (hourlyRateFilter.value !== null) {
    clients = clients.filter(client => client.hourly_rate === hourlyRateFilter.value)
  }

  return clients
})

const deleteClient = async (client: Client) => {
  if (client && confirm(`Êtes-vous sûr de vouloir supprimer le client "${client.name || 'Inconnu'}" ?`)) {
    const success = await clientStore.deleteClient(client.id)
    if (!success) {
      alert('Échec de la suppression du client.')
    }
  }
}

onMounted(() => {
  console.log('Début du chargement des clients...')
  clientStore.fetchClients().catch(error => {
    console.error('Erreur lors du chargement des clients:', error)
  }).finally(() => {
    console.log('Chargement terminé. Clients:', clientStore.clients)
  })
})
</script>

<style scoped>
.card {
  @apply bg-white shadow rounded-lg;
}
.card-header {
  @apply px-6 py-4 border-b border-gray-200;
}
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500;
}
</style>