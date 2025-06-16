<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Clients</h1>
        <p class="text-gray-600">Gérez vos clients et leurs informations</p>
      </div>
      <router-link to="/clients/create" class="btn-primary">
        <PlusIcon class="h-5 w-5 mr-2" />
        Nouveau Client
      </router-link>
    </div>
    
    <!-- Search and Filters -->
    <div class="card">
      <div class="card-body">
        <div class="flex items-center space-x-4">
          <div class="flex-1">
            <div class="relative">
              <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Rechercher un client..."
                class="pl-10 form-input"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Clients List -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des clients ({{ filteredClients.length }})
        </h3>
      </div>
      
      <div v-if="clientStore.loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      
      <div v-else-if="filteredClients.length === 0" class="card-body">
        <div class="text-center py-8">
          <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900">Aucun client trouvé</p>
          <p class="text-gray-500">Commencez par ajouter votre premier client</p>
          <router-link to="/clients/create" class="mt-4 btn-primary">
            Ajouter un client
          </router-link>
        </div>
      </div>
      
      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Client
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Adresse
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Créé le
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="client in filteredClients" :key="client.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-primary-500 rounded-full flex items-center justify-center">
                    <span class="text-white font-medium"><!-- {{ client.name.charAt(0) }} --></span>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ client.name }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ client.email }}</div>
                <div class="text-sm text-gray-500">{{ client.phone }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ client.address }}</div>
                <div class="text-sm text-gray-500">{{ client.city }}, {{ client.postal_code }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(client.created_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex items-center justify-end space-x-2">
                  <router-link 
                    :to="`/clients/${client.id}`"
                    class="text-primary-600 hover:text-primary-900"
                  >
                    Voir
                  </router-link>
                  <button
                    @click="deleteClient(client)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Supprimer
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useClientStore } from '../../stores/clients'
import type { Client } from '../../stores/clients'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  UsersIcon
} from '@heroicons/vue/24/outline'

const clientStore = useClientStore()
const searchQuery = ref('')

const filteredClients = computed(() => {
  if (!searchQuery.value) return clientStore.clients
  
  const query = searchQuery.value.toLowerCase()
  return clientStore.clients.filter(client =>
    client.name.toLowerCase().includes(query) ||
    client.email.toLowerCase().includes(query)
  )
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const deleteClient = async (client: Client) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer le client "${client.name}" ?`)) {
    await clientStore.deleteClient(client.id)
  }
}

onMounted(() => {
  clientStore.fetchClients()
})
</script>