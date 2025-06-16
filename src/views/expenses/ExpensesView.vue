<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Dépenses</h1>
        <p class="text-gray-600">Gérez vos dépenses et téléchargez vos reçus</p>
      </div>
      <div class="flex items-center space-x-4">
        <router-link to="/expenses/create" class="btn-secondary">
          <PlusIcon class="h-5 w-5 mr-2" />
          Nouvelle Dépense
        </router-link>
        <button @click="showCameraModal = true" class="btn-primary">
          <CameraIcon class="h-5 w-5 mr-2" />
          Scanner Facture
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Total Dépenses</p>
              <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(expenseStore.totalExpenses) }}</p>
            </div>
            <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <CurrencyDollarIcon class="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Nombre de Dépenses</p>
              <p class="text-2xl font-bold text-gray-900">{{ expenseStore.expensesCount }}</p>
            </div>
            <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DocumentTextIcon class="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Moyenne par Dépense</p>
              <p class="text-2xl font-bold text-gray-900">
                {{ formatCurrency(expenseStore.expensesCount > 0 ? expenseStore.totalExpenses / expenseStore.expensesCount : 0) }}
              </p>
            </div>
            <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <ChartBarIcon class="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Filters -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="form-label">Rechercher</label>
            <div class="relative">
              <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Description, fournisseur..."
                class="pl-10 form-input"
              />
            </div>
          </div>
          
          <div>
            <label class="form-label">Catégorie</label>
            <select v-model="categoryFilter" class="form-input">
              <option value="">Toutes les catégories</option>
              <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
          
          <div>
            <label class="form-label">Date de début</label>
            <input v-model="startDate" type="date" class="form-input" />
          </div>
          
          <div>
            <label class="form-label">Date de fin</label>
            <input v-model="endDate" type="date" class="form-input" />
          </div>
        </div>
      </div>
    </div>
    
    <!-- Expenses List -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des dépenses ({{ filteredExpenses.length }})
        </h3>
      </div>
      
      <div v-if="expenseStore.loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      
      <div v-else-if="filteredExpenses.length === 0" class="card-body">
        <div class="text-center py-8">
          <DocumentTextIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900">Aucune dépense trouvée</p>
          <p class="text-gray-500">Commencez par ajouter votre première dépense</p>
          <div class="mt-4 flex items-center justify-center space-x-4">
            <router-link to="/expenses/create" class="btn-primary">
              Ajouter une dépense
            </router-link>
            <button @click="showCameraModal = true" class="btn-secondary">
              Scanner une facture
            </button>
          </div>
        </div>
      </div>
      
      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dépense
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Catégorie
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Reçu
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="expense in filteredExpenses" :key="expense.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ expense.description }}</div>
                  <div v-if="expense.supplier" class="text-sm text-gray-500">{{ expense.supplier }}</div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="expenseStore.getCategoryInfo(expense.category).color">
                  {{ expenseStore.getCategoryInfo(expense.category).name }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(expense.date) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ formatCurrency(expense.amount) }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div v-if="expense.receipt_image" class="flex items-center">
                  <PhotoIcon class="h-5 w-5 text-green-500 mr-2" />
                  <button @click="viewReceipt(expense)" class="text-sm text-primary-600 hover:text-primary-900">
                    Voir
                  </button>
                </div>
                <span v-else class="text-sm text-gray-400">Aucun</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex items-center justify-end space-x-2">
                  <router-link 
                    :to="`/expenses/${expense.id}`"
                    class="text-primary-600 hover:text-primary-900"
                  >
                    Voir
                  </router-link>
                  <button
                    @click="deleteExpense(expense)"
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

    <!-- Camera Modal -->
    <div v-if="showCameraModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showCameraModal = false"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Scanner une facture
                </h3>
                
                <div class="space-y-4">
                  <div>
                    <label class="form-label">Télécharger une image</label>
                    <input
                      type="file"
                      accept="image/*"
                      @change="handleFileUpload"
                      class="form-input"
                    />
                  </div>
                  
                  <div v-if="expenseStore.ocrLoading" class="flex items-center justify-center py-4">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    <span class="ml-2 text-gray-600">Analyse en cours...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              @click="showCameraModal = false"
              class="btn-secondary"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Receipt Modal -->
    <div v-if="showReceiptModal && selectedReceipt" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showReceiptModal = false"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Reçu - {{ selectedReceipt.description }}
                </h3>
                
                <div class="text-center">
                  <img :src="selectedReceipt.receipt_image" alt="Reçu" class="max-w-full h-auto rounded-lg shadow-md" />
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              @click="showReceiptModal = false"
              class="btn-secondary"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useExpenseStore } from '../../stores/expenses'
import type { Expense } from '../../stores/expenses'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  DocumentTextIcon,
  CameraIcon,
  PhotoIcon,
  CurrencyDollarIcon,
  ChartBarIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const expenseStore = useExpenseStore()

const searchQuery = ref('')
const categoryFilter = ref('')
const startDate = ref('')
const endDate = ref('')
const showCameraModal = ref(false)
const showReceiptModal = ref(false)
const selectedReceipt = ref<Expense | null>(null)

const filteredExpenses = computed(() => {
  let filtered = expenseStore.expenses
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(expense =>
      expense.description.toLowerCase().includes(query) ||
      expense.supplier?.toLowerCase().includes(query)
    )
  }
  
  if (categoryFilter.value) {
    filtered = filtered.filter(expense => expense.category === categoryFilter.value)
  }
  
  if (startDate.value) {
    filtered = filtered.filter(expense => expense.date >= startDate.value)
  }
  
  if (endDate.value) {
    filtered = filtered.filter(expense => expense.date <= endDate.value)
  }
  
  return filtered.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    const ocrResult = await expenseStore.processReceiptOCR(file)
    
    if (ocrResult) {
      showCameraModal.value = false
      // Redirect to create expense with OCR data
      router.push({
        path: '/expenses/create',
        query: {
          description: ocrResult.description || '',
          amount: ocrResult.amount || '',
          supplier: ocrResult.supplier || '',
          date: ocrResult.date || new Date().toISOString().split('T')[0]
        }
      })
    }
  }
}

const viewReceipt = (expense: Expense) => {
  selectedReceipt.value = expense
  showReceiptModal.value = true
}

const deleteExpense = async (expense: Expense) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer la dépense "${expense.description}" ?`)) {
    await expenseStore.deleteExpense(expense.id)
  }
}

onMounted(() => {
  expenseStore.fetchExpenses()
})
</script>