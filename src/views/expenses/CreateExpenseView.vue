<template>
  <div class="max-w-2xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Nouvelle Dépense</h1>
      <p class="text-gray-600">Ajoutez une nouvelle dépense à votre liste</p>
    </div>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations de la dépense</h3>
        </div>
        
        <div class="card-body space-y-4">
          <div>
            <label for="description" class="form-label">Description *</label>
            <input
              id="description"
              v-model="form.description"
              type="text"
              required
              class="form-input"
              :class="{ 'border-red-500': errors.description }"
              placeholder="Description de la dépense"
            />
            <p v-if="errors.description" class="mt-1 text-sm text-red-600">{{ errors.description }}</p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="amount" class="form-label">Montant *</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                <input
                  id="amount"
                  v-model.number="form.amount"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  class="pl-8 form-input"
                  :class="{ 'border-red-500': errors.amount }"
                  placeholder="0.00"
                />
              </div>
              <p v-if="errors.amount" class="mt-1 text-sm text-red-600">{{ errors.amount }}</p>
            </div>
            
            <div>
              <label for="date" class="form-label">Date *</label>
              <input
                id="date"
                v-model="form.date"
                type="date"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.date }"
              />
              <p v-if="errors.date" class="mt-1 text-sm text-red-600">{{ errors.date }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="category" class="form-label">Catégorie *</label>
              <select
                id="category"
                v-model="form.category"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.category }"
              >
                <option value="">Sélectionner une catégorie</option>
                <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
                  {{ category.name }}
                </option>
              </select>
              <p v-if="errors.category" class="mt-1 text-sm text-red-600">{{ errors.category }}</p>
            </div>
            
            <div>
              <label for="supplier" class="form-label">Fournisseur</label>
              <input
                id="supplier"
                v-model="form.supplier"
                type="text"
                class="form-input"
                placeholder="Nom du fournisseur"
              />
            </div>
          </div>
          
          <div>
            <label for="notes" class="form-label">Notes</label>
            <textarea
              id="notes"
              v-model="form.notes"
              rows="3"
              class="form-input"
              placeholder="Notes additionnelles..."
            ></textarea>
          </div>
          
          <div>
            <label for="receipt" class="form-label">Reçu/Facture</label>
            <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
              <div class="space-y-1 text-center">
                <PhotoIcon class="mx-auto h-12 w-12 text-gray-400" />
                <div class="flex text-sm text-gray-600">
                  <label for="receipt-upload" class="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                    <span>Télécharger un fichier</span>
                    <input
                      id="receipt-upload"
                      type="file"
                      accept="image/*"
                      class="sr-only"
                      @change="handleReceiptUpload"
                    />
                  </label>
                  <p class="pl-1">ou glisser-déposer</p>
                </div>
                <p class="text-xs text-gray-500">PNG, JPG, GIF jusqu'à 10MB</p>
              </div>
            </div>
            
            <div v-if="receiptPreview" class="mt-4">
              <div class="relative inline-block">
                <img :src="receiptPreview" alt="Aperçu du reçu" class="h-32 w-auto rounded-lg shadow-md" />
                <button
                  type="button"
                  @click="removeReceipt"
                  class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <XMarkIcon class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="expenseStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ expenseStore.error }}</p>
      </div>
      
      <div class="flex items-center justify-end space-x-4">
        <router-link to="/expenses" class="btn-secondary">
          Annuler
        </router-link>
        <button
          type="submit"
          :disabled="expenseStore.loading"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': expenseStore.loading }"
        >
          <span v-if="expenseStore.loading">Création...</span>
          <span v-else>Créer la dépense</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useExpenseStore } from '../../stores/expenses'
import {
  PhotoIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const route = useRoute()
const expenseStore = useExpenseStore()

const form = reactive({
  description: '',
  amount: 0,
  category: '',
  date: new Date().toISOString().split('T')[0],
  supplier: '',
  notes: '',
  receipt_image: null as File | null
})

const errors = ref<{[key: string]: string}>({})
const receiptPreview = ref<string | null>(null)

const validateForm = () => {
  errors.value = {}
  
  if (!form.description.trim()) {
    errors.value.description = 'La description est requise'
  }
  
  if (!form.amount || form.amount <= 0) {
    errors.value.amount = 'Le montant doit être supérieur à 0'
  }
  
  if (!form.category) {
    errors.value.category = 'La catégorie est requise'
  }
  
  if (!form.date) {
    errors.value.date = 'La date est requise'
  }
  
  return Object.keys(errors.value).length === 0
}

const handleReceiptUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    form.receipt_image = file
    
    const reader = new FileReader()
    reader.onload = (e) => {
      receiptPreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const removeReceipt = () => {
  form.receipt_image = null
  receiptPreview.value = null
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  const formData = new FormData()
  formData.append('description', form.description)
  formData.append('amount', form.amount.toString())
  formData.append('category', form.category)
  formData.append('date', form.date)
  formData.append('supplier', form.supplier)
  formData.append('notes', form.notes)
  
  if (form.receipt_image) {
    formData.append('receipt_image', form.receipt_image)
  }
  
  const expense = await expenseStore.createExpense(formData as any)
  
  if (expense) {
    router.push('/expenses')
  }
}

onMounted(() => {
  // Pre-fill form with query parameters (from OCR)
  if (route.query.description) {
    form.description = route.query.description as string
  }
  if (route.query.amount) {
    form.amount = parseFloat(route.query.amount as string)
  }
  if (route.query.supplier) {
    form.supplier = route.query.supplier as string
  }
  if (route.query.date) {
    form.date = route.query.date as string
  }
})
</script>