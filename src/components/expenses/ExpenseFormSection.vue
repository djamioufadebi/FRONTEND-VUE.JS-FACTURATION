<template>
  <div class="bg-gray-50 p-6 rounded-lg">
    <h3 class="text-lg font-medium text-gray-900 mb-4">Informations de la dépense</h3>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <input
          id="description"
          v-model="form.description"
          type="text"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          :class="{ 'border-red-500': errors.description }"
          placeholder="Ex. Achat de matériel"
          :disabled="isProcessing"
        />
        <p v-if="errors.description" class="mt-1 text-sm text-red-600">{{ errors.description }}</p>
      </div>
      <div>
        <label for="amount" class="block text-sm font-medium text-gray-700">Montant *</label>
        <div class="mt-1 relative rounded-md shadow-sm">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</span>
          <input
            id="amount"
            v-model.number="form.amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            class="pl-7 block w-full rounded-md border-gray-300 focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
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
          v-model="form.invoice_date"
          type="date"
          required
          max="today"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          :class="{ 'border-red-500': errors.invoice_date }"
          :disabled="isProcessing"
        />
        <p v-if="errors.invoice_date" class="mt-1 text-sm text-red-600">{{ errors.invoice_date }}</p>
      </div>
      <div>
        <label for="category" class="block text-sm font-medium text-gray-700">Catégorie *</label>
        <select
          id="category"
          v-model="form.category"
          required
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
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
        <input
          id="currency"
          v-model="form.currency"
          type="text"
          maxlength="3"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          :class="{ 'border-red-500': errors.currency }"
          placeholder="Ex. USD, EUR"
          :disabled="isProcessing"
        />
        <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
      </div>
      <div>
        <label for="supplier" class="block text-sm font-medium text-gray-700">Fournisseur</label>
        <input
          id="supplier"
          v-model="form.supplier"
          type="text"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          :class="{ 'border-red-500': errors.supplier }"
          placeholder="Ex. Fournisseur XYZ"
          :disabled="isProcessing"
        />
        <p v-if="errors.supplier" class="mt-1 text-sm text-red-600">{{ errors.supplier }}</p>
      </div>
      <div>
        <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
        <select
          id="status"
          v-model="form.status"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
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
      <div class="md:col-span-2">
        <label for="notes" class="block text-sm font-medium text-gray-700">Notes</label>
        <textarea
          id="notes"
          v-model="form.notes"
          rows="3"
          class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          :class="{ 'border-red-500': errors.notes }"
          placeholder="Notes additionnelles..."
          :disabled="isProcessing"
        ></textarea>
        <p v-if="errors.notes" class="mt-1 text-sm text-red-600">{{ errors.notes }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useExpenseStore } from '../../stores/expenses'

defineProps<{ isProcessing: boolean }>()
const emit = defineEmits(['update:form', 'validate-amount'])

const expenseStore = useExpenseStore()
const form = reactive({
  description: '',
  amount: 0,
  category: '',
  invoice_date: new Date().toISOString().split('T')[0],
  currency: 'USD',
  supplier: '',
  status: '',
  notes: ''
})

const errors = ref<{ [key: string]: string }>({})
const statuses = ['draft', 'pending', 'approved', 'paid', 'rejected'] as const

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

const validateAmount = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = parseFloat(target.value)
  if (value <= 0) {
    errors.value.amount = 'Le montant doit être supérieur à 0.'
  } else {
    delete errors.value.amount
  }
  emit('validate-amount', event)
}
</script>