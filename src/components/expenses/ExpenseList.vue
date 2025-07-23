<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des dépenses ({{ filteredExpenses.length }})
        </h3>
        <div class="flex flex-col sm:flex-row gap-3">
          <router-link
            :to="{ name: 'CreateExpense' }"
            class="inline-flex items-center justify-center px-4 py-1.5 rounded-md bg-gray-100 text-gray-800 font-semibold hover:bg-gray-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 shadow-sm text-sm">
            <i class="fa fa-plus me-1.5"></i>
            Ajouter
          </router-link>
          <ScannerView v-model:show-camera-modal="showCameraModal" />
        </div>
      </div>
    </div>

    <!-- Section des filtres toujours visible -->
    <div class="card-body">
      <ExpenseFilters @update-filters="applyFiltersFromChild" />
    </div>

    <!-- Gestion du chargement -->
    <div v-if="expenseStore.loading" class="card-body">
      <div class="flex items-center justify-center py-6">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-sm text-gray-600">Chargement...</span>
      </div>
    </div>

    <!-- Message quand aucun résultat -->
    <div v-else-if="filteredExpenses.length === 0" class="card-body">
      <div class="text-center py-6">
        <DocumentTextIcon class="mx-auto h-10 w-10 text-gray-400" />
        <p class="mt-1 text-base text-gray-900">Aucune dépense trouvée</p>
        <p class="text-sm text-gray-500">Commencez par ajouter votre première dépense</p>
        <div class="mt-3 flex items-center justify-center space-x-3">
          <router-link :to="{ name: 'CreateExpense' }" class="btn-primary text-sm px-4 py-1.5">
            Ajouter
          </router-link>
          <button @click="$emit('update:show-camera-modal', true)" class="btn-secondary text-sm px-4 py-1.5">
            Scanner une facture
          </button>
        </div>
      </div>
    </div>

    <!-- Tableau des résultats -->
    <div v-else class="card-body mb-4">
      <table class="w-full divide-y divide-gray-100 border border-gray-200 rounded-lg shadow-sm">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-3 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Dépense
            </th>
            <th class="px-3 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Catégorie
            </th>
            <th class="px-3 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:table-cell hidden md:table-cell">
              Date
            </th>
            <th class="px-3 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:table-cell hidden lg:table-cell">
              Montant
            </th>
            <th class="px-3 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:table-cell hidden lg:table-cell">
              Statut
            </th>
            <th class="px-3 py-1.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sm:table-cell hidden lg:table-cell">
              Reçu
            </th>
            <th class="px-3 py-1.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-100">
          <tr v-for="expense in filteredExpenses" :key="expense.id" class="hover:bg-gray-50 transition-colors duration-200">
            <td class="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900">

              <div class="space-y-1">
                 <router-link
                      :to="`/expenses/${expense.id}/show`"
                      class="text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                    >
                   {{ expense.description }}
                    </router-link>
                <div v-if="expense.supplier" class="text-xs text-gray-500">{{ expense.supplier }}</div>
              </div>
            </td>
            <td class="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900">
              <span class="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                {{ expense.category }}
              </span>
            </td>
            <td class="px-3 py-1.5 whitespace-nowrap text-sm text-gray-500 sm:table-cell hidden md:table-cell">
              {{ formatDate(expense.invoice_date) }}
            </td>
            <td class="px-3 py-1.5 whitespace-nowrap text-sm text-gray-900 sm:table-cell hidden lg:table-cell">
              {{ expense.amount }} {{ expense.currency }}
            </td>
            <td class="px-3 py-1.5 whitespace-nowrap text-sm sm:table-cell hidden lg:table-cell">
              <span
                class="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium"
                :class="getStatusClass(expense.status)"
              >
                {{ getStatusLabel(expense.status) }}
              </span>
            </td>
            <td class="px-3 py-1.5 whitespace-nowrap text-sm sm:table-cell hidden lg:table-cell">
              <div v-if="expense.picture_path" class="flex items-center space-x-1">
                <PhotoIcon class="h-3 w-3 text-green-500" />
                <button
                  @click="handleViewReceipt(expense)"
                  class="text-xs text-primary-600 hover:text-primary-800"
                >
                  Voir
                </button>
              </div>
              <span v-else class="text-xs text-gray-400">Aucun</span>
            </td>
            <td class="px-3 py-1.5 whitespace-nowrap text-right relative">
              <DropdownButton
                button-text="Actions"
                button-class="text-xs px-2 py-1"
                menu-class="z-50"
                :items="[
                  { label: 'Voir', type: 'router-link', to: `/expenses/${expense.id}/show`, colorClass: 'text-primary-600' },
                  { label: 'Modifier', type: 'router-link', to: `/expenses/${expense.id}/edit`, colorClass: 'text-yellow-600' },
                  { label: 'Supprimer', action: () => deleteExpense(expense), colorClass: 'text-red-600' }
                ]"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useExpenseStore } from '../../stores/expenses'
import { useExpenseView } from '../../composables/useExpenseView'
import DropdownButton from '../../components/ui/DropdownButton.vue'
import ExpenseFilters from './ExpenseFilters.vue'
import { getImageRealUrl } from '../../services/api'
import ScannerView from './ScannerView.vue'

const showCameraModal = ref(false)
const expenseStore = useExpenseStore()
const { deleteExpense} = useExpenseView()
const {  formatDate } = useExpenseView()

const filteredExpenses = computed(() => expenseStore.expenses)

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    pending: 'En attente',
    approved: 'Approuvé',
    paid: 'Payé',
    rejected: 'Rejeté'
  }
  return labels[status as keyof typeof labels] || 'Inconnu'
}

defineProps<{
  showCameraModal: boolean
  showReceiptModal: boolean
  selectedReceipt: { url: string; description: string } | null
}>()

const emit = defineEmits(['update:show-camera-modal', 'update:show-receipt-modal', 'update:selected-receipt'])

const handleViewReceipt = (expense: any) => {
  const imageUrl = getImageRealUrl(expense.picture_path)
  if (!imageUrl) {
    console.error('URL invalide pour le reçu:', expense.picture_path)
    return
  }
  emit('update:selected-receipt', { url: imageUrl, description: expense.description || 'Reçu' })
  emit('update:show-receipt-modal', true)
}

const applyFiltersFromChild = (filters: Record<string, any>) => {
  const updatedFilters = { ...filters }
  Object.keys(updatedFilters).forEach(key => updatedFilters[key] === undefined && delete updatedFilters[key])
  expenseStore.fetchExpenses(updatedFilters)
}
</script>