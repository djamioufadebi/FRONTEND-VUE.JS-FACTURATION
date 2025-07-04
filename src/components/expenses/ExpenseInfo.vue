<template>
    <div class="card">
      <div class="card-header flex justify-between items-center">
        <h3 class="text-lg font-medium text-gray-900">Détails de la Dépense</h3>
        <button v-if="!editMode" @click="$emit('edit')" class="btn-secondary text-sm">Modifier</button>
      </div>

      <div class="card-body">
        <form v-if="editMode" @submit.prevent="handleSubmit" class="space-y-6">
          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Informations Générales</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-medium text-gray-700">Description *</label>
                <input v-model="editForm.description" type="text" class="mt-1 form-input" required />
                <p v-if="errors.description" class="mt-1 text-sm text-red-600">{{ errors.description }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Catégorie *</label>
                <input v-model="editForm.category" type="text" class="mt-1 form-input" required />
                <p v-if="errors.category" class="mt-1 text-sm text-red-600">{{ errors.category }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Fournisseur</label>
                <input v-model="editForm.supplier" type="text" class="mt-1 form-input" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Date *</label>
                <input v-model="editForm.invoice_date" type="date" class="mt-1 form-input" required />
                <p v-if="errors.invoice_date" class="mt-1 text-sm text-red-600">{{ errors.invoice_date }}</p>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Détails Financiers</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-medium text-gray-700">Montant *</label>
                <div class="relative mt-1">
                  <input v-model.number="editForm.amount" type="number" min="0" step="0.01" class="pl-8 form-input" required />
                  <span class="absolute inset-y-0 left-2 flex items-center text-gray-500">{{ editForm.currency || 'CAD' }}</span>
                </div>
                <p v-if="errors.amount" class="mt-1 text-sm text-red-600">{{ errors.amount }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Devise</label>
                <input v-model="editForm.currency" type="text" placeholder="Ex: CAD, EUR" class="mt-1 form-input" />
                <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Notes et Historique</h4>
            <div class="grid grid-cols-1 gap-6">
              <div>
                <label class="block text-sm font-medium text-gray-700">Notes</label>
                <textarea v-model="editForm.notes" rows="3" class="mt-1 form-input"></textarea>
              </div>
            </div>
          </div>

          <div v-if="editForm.picture_path" class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Reçu</h4>
            <div class="flex items-center space-x-4">
              <PhotoIcon class="h-6 w-6 text-green-500" />
              <button @click="viewReceipt" class="text-sm text-primary-600 hover:text-primary-900">Voir le reçu</button>
            </div>
          </div>

          <div class="flex items-center space-x-4 pt-6">
            <button type="submit" :disabled="loading" class="btn-primary flex items-center">
              <svg v-if="loading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              <span>{{ loading ? 'Sauvegarde...' : 'Sauvegarder' }}</span>
            </button>
            <button type="button" @click="$emit('cancel')" class="btn-secondary">Annuler</button>
          </div>
          <div v-if="error" class="mt-4 text-sm text-red-600">{{ error }}</div>
        </form>

        <div v-else class="space-y-6">
          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Informations Générales</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                <dt class="text-sm font-medium text-gray-500">Catégorie</dt>
                <dd class="mt-1">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="expenseStore.getCategoryInfo(expense.category).color"
                  >
                    {{ expense.category }}
                  </span>
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Fournisseur</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.supplier || 'N/A' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Date</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.invoice_date ? formatDate(expense.invoice_date) : 'Non définie' }}</dd>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Détails Financiers</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <dt class="text-sm font-medium text-gray-500">Montant</dt>
                <dd class="mt-1 text-lg font-bold text-gray-900">{{ formatCurrency(expense.amount) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Devise</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.currency || 'CAD' }}</dd>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Notes et Historique</h4>
            <div class="grid grid-cols-1 gap-6">
              <div v-if="expense.notes">
                <dt class="text-sm font-medium text-gray-500">Notes</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.notes }}</dd>
              </div>
              <div v-if="expense.user">
                <dt class="text-sm font-medium text-gray-500">Créé par</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.user.first_name }} {{ expense.user.last_name }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Créé le</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ formatDate(expense.created_at) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Mis à jour le</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ expense.updated_at ? formatDate(expense.updated_at) : 'Non mis à jour' }}</dd>
              </div>
            </div>
          </div>

          <div v-if="expense.picture_path" class="bg-gray-50 p-4 rounded-lg">
            <h4 class="text-md font-semibold text-gray-700 mb-4">Reçu</h4>
            <div class="flex items-center space-x-4">
              <PhotoIcon class="h-6 w-6 text-green-500" />
              <button @click="viewReceipt" class="text-sm text-primary-600 hover:text-primary-900">Voir le reçu</button>
            </div>
          </div>
        </div>
      </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useExpenseStore } from '../../stores/expenses'
import { PhotoIcon } from '@heroicons/vue/24/outline'
import { getImageRealUrl } from '../../services/api'

const props = defineProps<{
  expense: any
  editMode: boolean
}>()
const emit = defineEmits(['update', 'cancel', 'edit'])

const expenseStore = useExpenseStore()
const editForm = ref<any>({
  description: '',
  amount: 0,
  invoice_date: '',
  category: '',
  supplier: '',
  notes: '',
  currency: 'CAD'
})
const errors = ref<{ [key: string]: string }>({})
const loading = ref(false)
const error = ref<string | null>(null)

watch(
  () => props.expense,
  (newExpense) => {
    if (newExpense) {
      editForm.value = {
        ...newExpense,
        invoice_date: newExpense.invoice_date ? new Date(newExpense.invoice_date).toISOString().split('T')[0] : ''
      }
      console.log('Expense data loaded into editForm:', editForm.value)
    }
  },
  { immediate: true }
)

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

const validateForm = () => {
  errors.value = {}
  if (!editForm.value.description?.trim()) errors.value.description = 'La description est requise'
  if (!editForm.value.amount || editForm.value.amount < 0) errors.value.amount = 'Le montant doit être positif'
  if (!editForm.value.invoice_date) errors.value.invoice_date = 'La date est requise'
  if (!editForm.value.category?.trim()) errors.value.category = 'La catégorie est requise'
  return Object.keys(errors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return
  loading.value = true
  error.value = null
  try {
    console.log('Submitting form data:', editForm.value)
    const result = await expenseStore.updateExpense(props.expense.id, editForm.value)
    if (result) {
      console.log('Update successful, reloading data:', result)
      emit('update', result)
      emit('cancel')
    } else {
      throw new Error('Aucune donnée retournée par la mise à jour')
    }
  } catch (err: any) {
    console.error('Submission error:', err.response?.data || err.message)
    error.value = err.response?.data?.message || 'Une erreur est survenue lors de la modification'
    if (err.response?.data?.errorsList) {
      errors.value = err.response.data.errorsList.reduce((acc: any, err: any) => {
        acc[Object.keys(err)[0]] = Object.values(err)[0]
        return acc
      }, {})
    }
  } finally {
    loading.value = false
  }
}

const viewReceipt = () => {
  if (props.expense.picture_path) {
    const imageUrl = getImageRealUrl(props.expense.picture_path)
    console.log('URL du reçu:', imageUrl)
    if (imageUrl) {
      window.open(imageUrl, '_blank')
    } else {
      console.error('URL invalide pour le reçu:', props.expense.picture_path)
    }
  }
}
</script>

  <style scoped>
  .card {
    @apply bg-white shadow-md rounded-lg overflow-hidden;
  }

  .card-header {
    @apply px-6 py-4 border-b border-gray-200;
  }

  .card-body {
    @apply px-6 py-4;
  }

  .form-label {
    @apply block text-sm font-medium text-gray-700 mb-1;
  }

  .form-input {
    @apply w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-2 text-sm bg-white transition-colors;
  }

  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .btn-secondary {
    @apply bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }
  </style>


