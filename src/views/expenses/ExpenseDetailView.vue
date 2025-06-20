<template>
  <div v-if="expenseStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>
  
  <div v-else-if="expense" class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-gray-200">
      <div>
      <h1 class="text-2xl font-bold text-gray-900">{{ expense.description }}</h1>
      <p class="text-gray-600 text-sm mt-1">Détails de la dépense</p>
      </div>
      <div class="flex flex-row items-center gap-2 mt-2 md:mt-0">
      <button
        @click="editMode = !editMode"
        :class="[
        'inline-flex items-center px-4 py-2 rounded-md font-medium transition',
        editMode ? 'bg-gray-100 text-primary-700 border border-primary-600 hover:bg-primary-50' : 'bg-primary-600 text-white hover:bg-primary-700',
        'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
        ]"
      >
        <PencilIcon class="h-5 w-5 mr-2" />
        {{ editMode ? 'Annuler' : 'Modifier' }}
      </button>
      <button
        @click="deleteExpense"
        class="inline-flex items-center px-4 py-2 rounded-md font-medium bg-red-600 text-white hover:bg-red-700 transition focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
      >
        <TrashIcon class="h-5 w-5 mr-2" />
        Supprimer
      </button>
      </div>
    </div>
    
    <!-- Expense Information -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations</h3>
        </div>
        <div class="card-body">
          <form v-if="editMode" @submit.prevent="handleUpdate" class="space-y-4">
            <div>
              <label class="form-label">Description</label>
              <input v-model="editForm.description" type="text" class="form-input" required />
            </div>
            <div>
              <label class="form-label">Montant</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                <input v-model.number="editForm.amount" type="number" min="0" step="0.01" class="pl-8 form-input" required />
              </div>
            </div>
            <div>
              <label class="form-label">Date</label>
              <input v-model="editForm.date" type="date" class="form-input" required />
            </div>
            <div>
              <label class="form-label">Catégorie</label>
              <select v-model="editForm.category" class="form-input" required>
                <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="form-label">Fournisseur</label>
              <input v-model="editForm.supplier" type="text" class="form-input" />
            </div>
            <div>
              <label class="form-label">Notes</label>
              <textarea v-model="editForm.notes" rows="3" class="form-input"></textarea>
            </div>
            <div class="flex items-center space-x-4 pt-4">
              <button type="submit" class="btn-primary">Sauvegarder</button>
              <button type="button" @click="editMode = false" class="btn-secondary">Annuler</button>
            </div>
          </form>
          
          <div v-else class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">Montant</dt>
                <dd class="mt-1 text-lg font-bold text-gray-900">{{ formatCurrency(expense.amount) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Date</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ formatDate(expense.date) }}</dd>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">Catégorie</dt>
                <dd class="mt-1">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="expenseStore.getCategoryInfo(expense.category).color">
                    {{ expenseStore.getCategoryInfo(expense.category).name }}
                  </span>
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Fournisseur</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.supplier || 'Non renseigné' }}</dd>
              </div>
            </div>
            <div v-if="expense.notes">
              <dt class="text-sm font-medium text-gray-500">Notes</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ expense.notes }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Créé le</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(expense.created_at) }}</dd>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Receipt -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Reçu</h3>
        </div>
        <div class="card-body">
          <div v-if="expense.receipt_image" class="text-center">
            <img :src="expense.receipt_image" alt="Reçu" class="max-w-full h-auto rounded-lg shadow-md" />
            <div class="mt-4">
              <a :href="expense.receipt_image" target="_blank" class="btn-secondary">
                <ArrowTopRightOnSquareIcon class="h-5 w-5 mr-2" />
                Ouvrir en grand
              </a>
            </div>
          </div>
          <div v-else class="text-center py-8">
            <PhotoIcon class="mx-auto h-12 w-12 text-gray-400" />
            <p class="mt-2 text-sm text-gray-500">Aucun reçu disponible</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <div v-else class="text-center py-8">
    <p class="text-gray-500">Dépense introuvable</p>
    <router-link to="/expenses" class="mt-4 btn-primary">
      Retour aux dépenses
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useExpenseStore } from '../../stores/expenses'
import {
  PencilIcon,
  TrashIcon,
  PhotoIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const expenseStore = useExpenseStore()

const editMode = ref(false)
const editForm = reactive({
  description: '',
  amount: 0,
  date: '',
  category: '',
  supplier: '',
  notes: ''
})

const expense = computed(() => expenseStore.currentExpense)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const handleUpdate = async () => {
  if (!expense.value) return
  
  const updated = await expenseStore.updateExpense(expense.value.id, editForm)
  if (updated) {
    editMode.value = false
  }
}

const deleteExpense = async () => {
  if (!expense.value) return
  
  if (confirm(`Êtes-vous sûr de vouloir supprimer la dépense "${expense.value.description}" ?`)) {
    const deleted = await expenseStore.deleteExpense(expense.value.id)
    if (deleted) {
      router.push('/expenses')
    }
  }
}

onMounted(async () => {
  const expenseId = parseInt(route.params.id as string)
  const expenseData = await expenseStore.fetchExpense(expenseId)
  
  if (expenseData) {
    Object.assign(editForm, {
      description: expenseData.description,
      amount: expenseData.amount,
      date: expenseData.date,
      category: expenseData.category,
      supplier: expenseData.supplier || '',
      notes: expenseData.notes || ''
    })
  }
})
</script>