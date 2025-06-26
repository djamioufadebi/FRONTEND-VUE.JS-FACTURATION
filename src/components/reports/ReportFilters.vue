<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Filtres du rapport</h3>
    </div>
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label for="start-date" class="form-label">Date de début</label>
          <input id="start-date" v-model="filters.start_date" type="date" class="form-input" required aria-required="true" />
        </div>
        <div>
          <label for="end-date" class="form-label">Date de fin</label>
          <input id="end-date" v-model="filters.end_date" type="date" class="form-input" required aria-required="true" />
        </div>
        <div>
          <label for="client-id" class="form-label">Client</label>
          <select id="client-id" v-model="filters.client_id" class="form-input" aria-label="Sélectionner un client">
            <option value="">Tous les clients</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
        <div>
          <label for="category" class="form-label">Catégorie de dépense</label>
          <input id="category" v-model="filters.category" type="text" class="form-input" placeholder="Entrez une catégorie" />
        </div>
      </div>
      <div class="mt-6 flex items-center space-x-4">
        <button @click="$emit('generate-report')" :disabled="loading" class="btn-primary">
          <span v-if="loading" class="flex items-center">
            <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Génération...
          </span>
          <span v-else>Générer le rapport</span>
        </button>
        <div v-if="hasReport" class="flex items-center space-x-2">
          <button @click="$emit('export-pdf')" class="btn-secondary">
            <DocumentArrowDownIcon class="h-5 w-5 mr-2" /> Export PDF
          </button>
          <button @click="$emit('export-excel')" class="btn-secondary">
            <TableCellsIcon class="h-5 w-5 mr-2" /> Export Excel
          </button>
          <button @click="$emit('show-email-modal')" class="btn-secondary">
            <EnvelopeIcon class="h-5 w-5 mr-2" /> Envoyer par email
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DocumentArrowDownIcon, TableCellsIcon, EnvelopeIcon } from '@heroicons/vue/24/outline'
defineProps<{
  filters: { start_date: string; end_date: string; client_id: string; category: string }
  clients: { id: number; name: string }[]
  categories: { id: string; name: string }[]
  loading: boolean
  hasReport: boolean
}>()
defineEmits(['generate-report', 'export-pdf', 'export-excel', 'show-email-modal'])
</script>

<style scoped>
/* Styles hérités de ReportsView.vue */
</style> -->

<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Filtres du rapport</h3>
    </div>
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label for="start-date" class="form-label">Date de début</label>
          <input id="start-date" v-model="filters.start_date" type="date" class="form-input" required aria-required="true" />
        </div>
        <div>
          <label for="end-date" class="form-label">Date de fin</label>
          <input id="end-date" v-model="filters.end_date" type="date" class="form-input" required aria-required="true" />
        </div>
        <div>
          <label for="client-id" class="form-label">Client</label>
          <select id="client-id" v-model="filters.client_id" class="form-input" aria-label="Sélectionner un client">
            <option value="">Tous les clients</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
        <div>
          <label for="category" class="form-label">Catégorie de dépense</label>
          <input id="category" v-model="filters.category" type="text" class="form-input" placeholder="Entrez une catégorie" />
        </div>
      </div>
      <div class="mt-6 flex items-center space-x-4">
        <button @click="$emit('generate-report')" :disabled="loading" class="btn-primary">
          <span v-if="loading" class="flex items-center">
            <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Génération...
          </span>
          <span v-else>Générer le rapport</span>
        </button>
        <div v-if="hasReport" class="flex items-center space-x-2">
          <button @click="$emit('export-pdf')" class="btn-secondary">
            <DocumentArrowDownIcon class="h-5 w-5 mr-2" /> Export PDF
          </button>
          <button @click="$emit('export-excel')" class="btn-secondary">
            <TableCellsIcon class="h-5 w-5 mr-2" /> Export Excel
          </button>
          <button @click="$emit('show-email-modal')" class="btn-secondary">
            <EnvelopeIcon class="h-5 w-5 mr-2" /> Envoyer par email
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DocumentArrowDownIcon, TableCellsIcon, EnvelopeIcon } from '@heroicons/vue/24/outline'

// Définir les types des props avec flexibilité
interface Client {
  id: number
  name: string
  [key: string]: any // Permet d'accepter les champs supplémentaires comme email, phone, etc.
}

interface Category {
  id: string
  name: string
  [key: string]: any // Flexibilité pour les champs supplémentaires
}

defineProps<{
  filters: { start_date: string; end_date: string; client_id: string; category: string }
  clients: Client[]
  categories: Category[]
  loading?: boolean // Optionnel avec valeur par défaut
  hasReport?: boolean // Optionnel avec valeur par défaut
}>()

defineEmits(['generate-report', 'export-pdf', 'export-excel', 'show-email-modal'])

// Valeurs par défaut si non fournies
const props = defineProps<{
  loading?: boolean
  hasReport?: boolean
}>()
const loading = computed(() => props.loading ?? false)
const hasReport = computed(() => props.hasReport ?? false)
</script>

<style scoped>
/* Styles hérités de ReportsView.vue */
</style> -->

<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Filtres du rapport</h3>
    </div>
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label for="start-date" class="form-label">Date de début</label>
          <input id="start-date" v-model="filters.start_date" type="date" class="form-input" required aria-required="true" />
        </div>
        <div>
          <label for="end-date" class="form-label">Date de fin</label>
          <input id="end-date" v-model="filters.end_date" type="date" class="form-input" required aria-required="true" />
        </div>
        <div>
          <label for="client-id" class="form-label">Client</label>
          <select id="client-id" v-model="filters.client_id" class="form-input" aria-label="Sélectionner un client">
            <option value="">Tous les clients</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
        <div>
          <label for="category" class="form-label">Catégorie de dépense</label>
          <input id="category" v-model="filters.category" type="text" class="form-input" placeholder="Entrez une catégorie" />
        </div>
      </div>
      <div class="mt-6 flex items-center space-x-4">
        <button @click="$emit('generate-report')" :disabled="loading" class="btn-primary">
          <span v-if="loading" class="flex items-center">
            <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Génération...
          </span>
          <span v-else>Générer le rapport</span>
        </button>
        <div v-if="hasReport" class="flex items-center space-x-2">
          <button @click="$emit('export-pdf')" class="btn-secondary">
            <DocumentArrowDownIcon class="h-5 w-5 mr-2" /> Export PDF
          </button>
          <button @click="$emit('export-excel')" class="btn-secondary">
            <TableCellsIcon class="h-5 w-5 mr-2" /> Export Excel
          </button>
          <button @click="$emit('show-email-modal')" class="btn-secondary">
            <EnvelopeIcon class="h-5 w-5 mr-2" /> Envoyer par email
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DocumentArrowDownIcon, TableCellsIcon, EnvelopeIcon } from '@heroicons/vue/24/outline'

// Interface pour les types flexibles
interface Client {
  id: number
  name: string
  [key: string]: any // Permet d'accepter les champs supplémentaires comme email, phone, etc.
}

interface Category {
  id: string
  name: string
  [key: string]: any // Flexibilité pour les champs supplémentaires
}

// Définir toutes les props en un seul appel avec withDefaults
const props = withDefaults(defineProps<{
  filters: { start_date: string; end_date: string; client_id: string; category: string }
  clients: Client[]
  categories: Category[]
  loading?: boolean
  hasReport?: boolean
}>(), {
  loading: false,
  hasReport: false
})

// Utiliser les props directement
const { filters, loading, hasReport } = props

defineEmits(['generate-report', 'export-pdf', 'export-excel', 'show-email-modal'])
</script>

<style scoped>
/* Styles hérités de ReportsView.vue */
</style>