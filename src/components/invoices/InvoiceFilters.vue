<template>
  <div class="relative bg-white p-6 rounded-lg shadow flex flex-col gap-4 mt-4">
    <!-- Ligne avec champ de recherche et collapse des filtres -->
    <div class="flex flex-col sm:flex-row gap-4 items-start">

      <div class="relative flex-1 min-w-0 z-10">
        <label class="form-label">Rechercher</label>
        <div class="relative">
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            v-model="filters.search_query"
            type="text"
            placeholder="Numéro, client..."
            class="pl-10 form-input"
            @input="debounceSearch"
          />
        </div>
      </div>

      <!-- Collapse des filtres flottant -->
      <div class="flex-1 min-w-0 z-20">
        <details class="group relative">
          <summary
            class="flex items-center justify-between border-b border-gray-300 pb-1 text-gray-700 transition-colors hover:border-gray-400 hover:text-gray-900 [&::-webkit-details-marker]:hidden"
          >
            <span class="text-sm font-medium">Filtres</span>
            <span class="transition-transform group-open:-rotate-180">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 20 20"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-5"
              >
                <path
                  fill-rule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clip-rule="evenodd"
                />
              </svg>
            </span>
          </summary>

          <div
            class="absolute top-full left-0 w-full divide-y divide-gray-300 rounded border border-gray-300 bg-white shadow-lg mt-2 p-2 z-30 transition-all duration-300 ease-in-out group-open:max-h-96 group-open:opacity-100 group-closed:max-h-0 group-closed:opacity-0 overflow-y-auto"
          >
            <!-- Section des filtres de base -->
            <div class="p-3">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="form-label">Statut</label>
                  <select v-model="filters.status_filter" class="form-input" @change="emitUpdate">
                    <option value="">Tous les statuts</option>
                    <option value="draft">Brouillon</option>
                    <option value="sent">Envoyée</option>
                    <option value="paid">Payée</option>
                    <option value="overdue">Échue</option>
                  </select>
                </div>
                <div>
                  <label class="form-label">Période</label>
                  <select v-model="filters.period_filter" class="form-input" @change="emitUpdate">
                    <option value="">Toutes les périodes</option>
                    <option value="this_month">Ce mois</option>
                    <option value="last_month">Mois dernier</option>
                    <option value="this_year">Cette année</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Sous-catégorie Filtres avancés -->
            <details class="group relative">
              <summary
                class="flex items-center justify-between px-3 py-2 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
              >
                <span class="text-sm font-medium">Filtres avancés</span>
                <span class="transition-transform group-open:-rotate-180">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 20"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="size-5"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </span>
              </summary>
              <div class="p-3">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label class="form-label">Client</label>
                    <select v-model="filters.client_id" class="form-input" @change="emitUpdate">
                      <option value="">Tous les clients</option>
                      <option v-for="client in clients" :key="client.id" :value="client.id">
                        {{ client.name }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label">Date de début</label>
                    <input v-model="filters.date_from" type="date" class="form-input" @change="emitUpdate" />
                  </div>
                  <div>
                    <label class="form-label">Date d'échéance</label>
                    <input v-model="filters.due_date" type="date" class="form-input" @change="emitUpdate" />
                  </div>
                  <div v-if="isAdmin">
                    <label class="form-label">Utilisateur</label>
                    <select v-model="filters.user_id" class="form-input" :disabled="!isAdmin" @change="emitUpdate">
                      <option value="">Tous les utilisateurs</option>
                      <option v-for="user in users" :key="user.id" :value="user.id">
                        {{ user.first_name }} {{ user.last_name }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <button @click="resetFilters" class="btn-secondary mt-4">Réinitialiser</button>
                  </div>
                </div>
              </div>
            </details>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, defineProps, defineEmits, onMounted } from 'vue'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import { useAuthStore } from '../../stores/auth'
import { debounce } from 'lodash'

const props = defineProps<{
  filters: {
    search_query?: string
    status_filter?: string
    period_filter?: string
    client_id?: number | null
    date_from?: string | null
    due_date?: string | null
    user_id?: number | null
  }
  clients: { id: number; name: string }[]
  users: { id: number; first_name: string; last_name: string }[]
}>()

const emit = defineEmits(['update-filters'])

const filters = ref({ ...props.filters }) // Copie réactive des filtres
const authStore = useAuthStore()
const isAdmin = computed(() => authStore.getUserRoles.includes('admin'))
const isLargeScreen = ref(window.innerWidth >= 768)
const isAdvancedOpen = ref(false)

onMounted(() => {
  const handleResize = () => (isLargeScreen.value = window.innerWidth >= 768)
  window.addEventListener('resize', handleResize)
})

const debounceSearch = debounce(() => {
  console.log('Emitting filters:', filters.value)
  emit('update-filters', filters.value)
}, 300)

const emitUpdate = () => {
  console.log('Emitting filters:', filters.value)
  emit('update-filters', filters.value)
}

const resetFilters = () => {
  filters.value = {
    search_query: undefined,
    status_filter: undefined,
    period_filter: undefined,
    client_id: null,
    date_from: null,
    due_date: null,
    user_id: null
  }
  emit('update-filters', filters.value)
}
</script>