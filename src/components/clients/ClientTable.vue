<template>
  <div v-if="loading" class="card-body">
    <div class="flex items-center justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      <span class="ml-2 text-gray-600">Chargement...</span>
    </div>
  </div>

  <div v-else-if="filteredClients.length === 0" class="card-body">
    <div class="text-center py-8">
      <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
      <p class="mt-2 text-lg text-gray-900">Aucun client trouvé</p>
      <p class="text-gray-500">Vérifiez l'API ou ajoutez un client. Erreur: {{ error || 'Aucune erreur spécifique' }}</p>
      <router-link to="/clients/create" class="mt-4 btn-primary">
        Ajouter un client
      </router-link>
    </div>
  </div>

  <div v-else class="card-body overflow-x-auto">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
            Nom
          </th>
          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
            Contact
          </th>
          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
            Adresse
          </th>
          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
            Taux Horaire
          </th>
          <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
            Créé le
          </th>
          <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        <tr v-for="client in filteredClients" :key="client.id" class="hover:bg-gray-50 transition-colors duration-200">
          <td class="px-4 py-4 whitespace-nowrap sm:table-cell hidden">
            <div class="flex items-center">
              <div class="h-10 w-10 bg-primary-500 rounded-full flex items-center justify-center">
                <span class="text-white font-medium">{{ client.name ? client.name.charAt(0) : '?' }}</span>
              </div>
              <div class="ml-4">
                <div class="text-sm font-medium text-gray-900">{{ client.name || 'N/A' }}</div>
              </div>
            </div>
          </td>
          <td class="px-4 py-4 whitespace-nowrap sm:table-cell hidden">
            <div class="text-sm text-gray-900">{{ client.email || 'N/A' }}</div>
            <div class="text-sm text-gray-500">{{ client.phone || 'N/A' }}</div>
          </td>
          <td class="px-4 py-4 whitespace-nowrap sm:table-cell hidden">
            <div class="text-sm text-gray-900">{{ client.address || 'N/A' }}</div>
          </td>
          <td class="px-4 py-4 whitespace-nowrap md:table-cell hidden">
            <div class="text-sm text-gray-500">{{ client.hourly_rate ? `${client.hourly_rate} €` : 'N/A' }}</div>
          </td>
          <td class="px-4 py-4 whitespace-nowrap md:table-cell hidden">
            <div class="text-sm text-gray-500">{{ formatDate(client.created_at) }}</div>
          </td>
          <td class="px-4 py-4 whitespace-nowrap text-right">
            <Menu as="div" class="relative inline-block text-left">
              <div>
                <MenuButton class="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
                  Actions
                  <svg class="-mr-1 h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                  </svg>
                </MenuButton>
              </div>

              <transition enter-active-class="transition ease-out duration-100" enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75" leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
                <MenuItems class="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div class="py-1">
                    <MenuItem v-slot="{ active }">
                      <router-link :to="`/clients/${client.id}`" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block px-4 py-2 text-sm']">
                        Voir
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <router-link :to="`/clients/${client.id}/edit`" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block px-4 py-2 text-sm']">
                        Modifier
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <button @click="$emit('delete', client)" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block w-full text-left px-4 py-2 text-sm text-red-600']">
                        Supprimer
                      </button>
                    </MenuItem>
                  </div>
                </MenuItems>
              </transition>
            </Menu>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import { UsersIcon } from '@heroicons/vue/24/outline'
import { formatDate } from '../../utils/date'
import type { Client } from '../../types'

defineProps<{
  filteredClients: Client[]
  loading: boolean
  error: string | null
}>()

defineEmits(['delete'])
</script>

<style scoped>
.card {
  @apply bg-white shadow rounded-lg;
}
.card-body {
  @apply p-6;
}
</style> 

<!-- <template>
  <div v-if="loading" class="card-body">
    <div class="flex items-center justify-center py-2 sm:py-4">
      <div class="animate-spin rounded-full h-6 sm:h-8 w-6 sm:w-8 border-b-2 border-primary-600"></div>
      <span class="ml-1 sm:ml-2 text-sm sm:text-base text-gray-600">Chargement...</span>
    </div>
  </div>

  <div v-else-if="filteredClients.length === 0" class="card-body">
    <div class="text-center py-4 sm:py-6">
      <UsersIcon class="mx-auto h-6 sm:h-8 w-6 sm:w-8 text-gray-400" />
      <p class="mt-1 sm:mt-2 text-sm sm:text-base text-gray-900">Aucun client trouvé</p>
      <p class="text-xs sm:text-sm text-gray-500">Vérifiez l'API ou ajoutez un client.</p>
      <router-link to="/clients/create" class="btn primary mt-2 sm:mt-3">Ajouter un client</router-link>
    </div>
  </div>

  <div v-else class="card-body overflow-x-auto">
    <table class="table">
      <thead>
        <tr>
          <th class="px-2 sm:px-4 py-1 sm:py-2 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
            Nom
          </th>
          <th class="px-2 sm:px-4 py-1 sm:py-2 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
            Contact
          </th>
          <th class="px-2 sm:px-4 py-1 sm:py-2 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
            Adresse
          </th>
          <th class="px-2 sm:px-4 py-1 sm:py-2 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
            Taux Horaire
          </th>
          <th class="px-2 sm:px-4 py-1 sm:py-2 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        <tr v-for="client in filteredClients" :key="client.id" class="hover:bg-gray-50 transition-colors duration-200">
          <td class="px-2 sm:px-4 py-1 sm:py-2 whitespace-nowrap sm:table-cell hidden">
            <div class="flex items-center">
              <div class="h-6 sm:h-8 w-6 sm:w-8 bg-primary-500 rounded-full flex items-center justify-center">
                <span class="text-white text-xs sm:text-sm font-medium">{{ client.name?.charAt(0) || '?' }}</span>
              </div>
              <div class="ml-1 sm:ml-2">
                <div class="text-xs sm:text-sm font-medium text-gray-900">{{ client.name || 'N/A' }}</div>
              </div>
            </div>
          </td>
          <td class="px-2 sm:px-4 py-1 sm:py-2 whitespace-nowrap md:table-cell hidden">
            <div class="text-xs sm:text-sm text-gray-900">{{ client.email || 'N/A' }}</div>
            <div class="text-xs sm:text-sm text-gray-500">{{ client.phone || 'N/A' }}</div>
          </td>
          <td class="px-2 sm:px-4 py-1 sm:py-2 whitespace-nowrap lg:table-cell hidden">
            <div class="text-xs sm:text-sm text-gray-900">{{ client.address || 'N/A' }}</div>
          </td>
          <td class="px-2 sm:px-4 py-1 sm:py-2 whitespace-nowrap lg:table-cell hidden">
            <div class="text-xs sm:text-sm text-gray-500">{{ client.hourly_rate ? `${client.hourly_rate} €` : 'N/A' }}</div>
          </td>
          <td class="px-2 sm:px-4 py-1 sm:py-2 whitespace-nowrap text-right">
            <Menu as="div" class="relative inline-block text-left">
              <div>
                <MenuButton class="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
                  Actions
                  <svg class="-mr-1 h-3 sm:h-4 w-3 sm:w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                  </svg>
                </MenuButton>
              </div>
              <transition enter-active-class="transition ease-out duration-100" enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75" leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
                <MenuItems class="absolute right-0 z-10 mt-1 sm:mt-2 w-28 sm:w-36 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div class="py-1">
                    <MenuItem v-slot="{ active }">
                      <router-link :to="`/clients/${client.id}`" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm']">
                        Voir
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <router-link :to="`/clients/${client.id}/edit`" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm']">
                        Modifier
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <button @click="$emit('delete', client)" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block w-full text-left px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm text-red-600']">
                        Supprimer
                      </button>
                    </MenuItem>
                  </div>
                </MenuItems>
              </transition>
            </Menu>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import { UsersIcon } from '@heroicons/vue/24/outline'
import { formatDate } from '../utils/date'
import type { Client } from '../types'

defineProps<{
  filteredClients: Client[]
  loading: boolean
  error: string | null
}>()

defineEmits(['delete'])
</script>

<style scoped>
.card {
  @apply bg-white shadow rounded-lg;
}
.card-body {
  @apply p-6;
}
</style> -->