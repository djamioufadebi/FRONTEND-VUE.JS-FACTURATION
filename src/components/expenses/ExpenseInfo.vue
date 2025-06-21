<template>
  <div class="card">

    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Informations</h3>
    </div>

    <div class="card-body">
      <form v-if="editMode" @submit.prevent="$emit('update', editForm)" class="space-y-4">
        
        <div>
          <label class="form-label">Description</label>
          <input v-model="editForm.description" type="text" class="form-input" required />
        </div>

        <div>
          <label class="form-label">Montant</label>
          <div class="relative">
            <input v-model.number="editForm.amount" type="number" min="0" step="0.01" class="pl-8 form-input" required />
          </div>
        </div>

        <div>
          <label class="form-label">Date</label>
          <input v-model="editForm.invoice_date" type="date" class="form-input" required /> 
        </div>

        <div>
          <label class="form-label">Catégorie</label>
          <input v-model="editForm.category" type="text" class="form-input" required />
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
          <button type="button" @click="$emit('cancel')" class="btn-secondary">Annuler</button>
        </div>
      </form>

      <div v-else class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
        <dt class="text-sm font-medium text-gray-500">Description</dt>
        <dd class="mt-1 text-sm text-gray-900">{{ expense.description }}</dd>
        </div>
        <div>
        <dt class="text-sm font-medium text-gray-500">Statut</dt>
        <dd class="mt-1 text-sm text-gray-900">
          <span
          class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
          :class="expense.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'"
          >
          {{ expense.status === 'paid' ? 'Payée' : 'En attente' }}
          </span>
        </dd>
        </div>
          <div>
        <dt class="text-sm font-medium text-gray-500">Montant</dt>
        <dd class="mt-1 text-lg font-bold text-gray-900">{{ formatCurrency(expense.amount) }}</dd>
          </div>
          <div>
        <dt class="text-sm font-medium text-gray-500">Date</dt>
        <dd class="mt-1 text-sm text-gray-900">{{ expense.invoice_date ? formatDate(expense.invoice_date) : 'Non définie' }}</dd>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
        <dt class="text-sm font-medium text-gray-500">Catégorie</dt>
        <dd class="mt-1">
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
            :class="expenseStore.getCategoryInfo(expense.category).color"
          >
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
        <div v-if="expense.user">
          <dt class="text-sm font-medium text-gray-500">Créé par</dt>
          <dd class="mt-1 text-sm text-gray-900">
        {{ expense.user.first_name}} {{ expense.user.last_name }} 
          </dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500"> Le</dt>
          <dd class="mt-1 text-sm text-gray-900">{{ formatDate(expense.created_at) }}</dd>
        </div>
        
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { useExpenseStore } from '../../stores/expenses'

const props = defineProps<{
  expense: any
  editMode: boolean
  editForm: any
}>()
const emit = defineEmits(['update', 'cancel'])

const expenseStore = useExpenseStore()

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
    currency: props.expense.currency || 'CAD'
  }).format(amount)
}
</script>



