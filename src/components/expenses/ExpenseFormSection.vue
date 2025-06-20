<template>
  <div class="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
    <h3 class="text-xl font-semibold text-gray-900 mb-8">Informations de la dépense</h3>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <input
          id="description"
          v-model.debounce="formData.description"
          type="text"
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
          :class="{ 'border-red-500': errors.description }"
          placeholder="Ex. Achat de matériel"
          :disabled="isProcessing"
          @input="validateField('description', $event.target.value)"
        />
        <p v-if="errors.description" class="mt-1 text-sm text-red-600">{{ errors.description }}</p>
      </div>
      <div>
        <label for="amount" class="block text-sm font-medium text-gray-700">Montant *</label>
        <div class="mt-2 relative rounded-lg shadow-sm">
          <span class="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-500">$</span>
          <input
            id="amount"
            v-model.number.debounce="formData.amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            class="pl-10 block w-full px-5 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
            :class="{ 'border-red-500': errors.amount }"
            placeholder="0.00"
            :disabled="isProcessing"
            @input="$emit('validate-amount', $event)"
          />
        </div>
        <p v-if="errors.amount" class="mt-1 text-sm text-red-600">{{ errors.amount }}</p>
      </div>
      <div>
        <label for="invoice_date" class="block text-sm font-medium text-gray-700">Date *</label>
        <input
          id="invoice_date"
          v-model.debounce="formData.invoice_date"
          type="date"
          required
          max="today"
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
          :class="{ 'border-red-500': errors.invoice_date }"
          :disabled="isProcessing"
          @input="validateField('invoice_date', $event.target.value)"
        />
        <p v-if="errors.invoice_date" class="mt-1 text-sm text-red-600">{{ errors.invoice_date }}</p>
      </div>
      <div>
        <label for="category" class="block text-sm font-medium text-gray-700">Catégorie *</label>
        <select
          id="category"
          v-model="formData.category"
          required
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm appearance-none bg-white"
          :class="{ 'border-red-500': errors.category }"
          :disabled="isProcessing"
        >
          <option value="">Sélectionner une catégorie</option>
          <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>
        <p v-if="errors.category" class="mt-1 text-sm text-red-600">{{ errors.category }}</p>
      </div>
      <div>
        <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
        <select
          id="currency"
          v-model="formData.currency"
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm appearance-none bg-white"
          :class="{ 'border-red-500': errors.currency }"
          :disabled="isProcessing"
        >
          <option value="">Sélectionner une devise</option>
          <option v-for="currency in currencies" :key="currency" :value="currency">
            {{ currency }}
          </option>
        </select>
        <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
      </div>
      <div>
        <label for="supplier" class="block text-sm font-medium text-gray-700">Fournisseur</label>
        <input
          id="supplier"
          v-model.debounce="formData.supplier"
          type="text"
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
          :class="{ 'border-red-500': errors.supplier }"
          placeholder="Ex. Fournisseur XYZ"
          :disabled="isProcessing"
          @input="validateField('supplier', $event.target.value)"
        />
        <p v-if="errors.supplier" class="mt-1 text-sm text-red-600">{{ errors.supplier }}</p>
      </div>
      <div>
        <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
        <select
          id="status"
          v-model="formData.status"
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm appearance-none bg-white"
          :class="{ 'border-red-500': errors.status }"
          :disabled="isProcessing"
        >
          <option value="">Sélectionner un statut</option>
          <option v-for="status in statuses" :key="status" :value="status">
            {{ getStatusLabel(status) }}
          </option>
        </select>
        <p v-if="errors.status" class="mt-1 text-sm text-red-600">{{ errors.status }}</p>
      </div>
      <div class="lg:col-span-2">
        <label for="notes" class="block text-sm font-medium text-gray-700">Notes</label>
        <textarea
          id="notes"
          v-model.debounce="formData.notes"
          rows="4"
          class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
          :class="{ 'border-red-500': errors.notes }"
          placeholder="Notes additionnelles..."
          :disabled="isProcessing"
          @input="validateField('notes', $event.target.value)"
        ></textarea>
        <p v-if="errors.notes" class="mt-1 text-sm text-red-600">{{ errors.notes }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, watch } from 'vue'
import { useExpenseStore } from '../../stores/expenses'

const props = defineProps<{ isProcessing: boolean }>()
const emit = defineEmits(['validate-amount'])

const expenseStore = useExpenseStore()

const errors = ref<{ [key: string]: string }>({})

// Déclaration de formData pour le formulaire de dépense
const formData = ref({
  description: '',
  amount: null as number | null,
  invoice_date: '',
  category: '',
  currency: '',
  supplier: '',
  status: '',
  notes: ''
})

const statuses = ['draft', 'pending', 'approved', 'paid', 'rejected'] as const
const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'CHF'] 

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

const validateField = (field: string, value: string) => {
  switch (field) {
    case 'description':
      if (!value.trim() && props.isProcessing) errors.value[field] = 'La description est requise.'
      else if (value.length > 1000) errors.value[field] = 'La description ne doit pas dépasser 1000 caractères.'
      else delete errors.value[field]
      break
    case 'invoice_date':
      if (!value && props.isProcessing) errors.value[field] = 'La date est requise.'
      else if (new Date(value) > new Date()) errors.value[field] = 'La date doit être aujourd’hui ou antérieure.'
      else delete errors.value[field]
      break
    case 'supplier':
      if (value.length > 255) errors.value[field] = 'Le fournisseur ne doit pas dépasser 255 caractères.'
      else delete errors.value[field]
      break
    case 'notes':
      if (value.length > 1000) errors.value[field] = 'Les notes ne doivent pas dépasser 1000 caractères.'
      else delete errors.value[field]
      break
    case 'currency':
      if (value && value.length > 3) errors.value[field] = 'La devise doit être au format ISO 4217 (ex. "USD").'
      else delete errors.value[field]
      break
  }
}

// Synchronisation avec les erreurs du store si nécessaire
watch(() => expenseStore.error, (newError) => {
  if (newError) errors.value.general = newError
})
</script>