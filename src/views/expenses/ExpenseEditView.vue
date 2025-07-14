<template>
  <div class="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <EditExpenseHeader :expense="form" />
    <div
      class="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-xl"
    >
      <div class="p-8">
        <ModeSelector v-model:mode="mode" />
        <form @submit.prevent="handleSubmit" class="space-y-8">
          <UploadSection
            :mode="mode"
            :is-processing="isProcessing"
            :picture-preview="picturePreview"
            :errors="errors"
            @picture-upload="handleOcrUpload"
            @remove-picture="removePicture"
          />
          <ExpenseFormSection
            v-model:form="form"
            :errors="errors"
            :is-processing="isProcessing"
            @validate-amount="validateAmount"
          />
          <ErrorMessage :error="expenseStore.error || errors.general" />
          <FormActions :is-processing="isProcessing" />
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useExpenseStore } from '../../stores/expenses'
import EditExpenseHeader from '../../components/expenses/EditExpenseHeader.vue'
import ModeSelector from '../../components/expenses/ModeSelector.vue'
import ExpenseFormSection from '../../components/expenses/ExpenseFormSection.vue'
import UploadSection from '../../components/expenses/UploadSection.vue'
import ErrorMessage from '../../components/expenses/ErrorMessage.vue'
import FormActions from '../../components/expenses/FormActions.vue'
import { debounce } from 'lodash'

const router = useRouter()
const route = useRoute()
const expenseStore = useExpenseStore()

const mode = ref<'manual' | 'auto'>('manual')
const isProcessing = ref(false)
const errors = ref<{ [key: string]: string }>({})
const picturePreview = ref<string | null>(null)
const objectUrl = ref<string | null>(null)

interface ExpenseForm {
  id: number
  description: string
  amount: number
  category: string
  invoice_date: string
  currency: string
  supplier: string
  status: string
  notes: string
  picture: File | null
}

const form = ref<ExpenseForm>({
  id: 0,
  description: '',
  amount: 0,
  category: '',
  invoice_date: new Date().toISOString().split('T')[0],
  currency: 'USD',
  supplier: '',
  status: 'draft',
  notes: '',
  picture: null
})

const statuses = ['draft', 'pending', 'approved', 'paid', 'rejected'] as const

// Définition de validateForm avec typage correct
const validateForm = debounce(() => {
  errors.value = {}
  if (!form.value.description?.trim() && mode.value === 'manual') {
    errors.value.description = 'La description est requise.'
  } else if (form.value.description && form.value.description.length > 1000) {
    errors.value.description = 'La description ne doit pas dépasser 1000 caractères.'
  }
  if ((!form.value.amount || form.value.amount <= 0) && mode.value === 'manual') {
    errors.value.amount = 'Le montant doit être supérieur à 0.'
  }
  if (!form.value.category && mode.value === 'manual') {
    errors.value.category = 'La catégorie est requise.'
  }
  if (!form.value.invoice_date && mode.value === 'manual') {
    errors.value.invoice_date = 'La date est requise.'
  } else if (form.value.invoice_date && new Date(form.value.invoice_date) > new Date()) {
    errors.value.invoice_date = 'La date doit être aujourd’hui ou antérieure.'
  }
  if (form.value.currency && !/^[A-Z]{3}$/.test(form.value.currency)) {
    errors.value.currency = 'La devise doit être un code ISO 4217 valide (ex. "USD").'
  }
  if (form.value.supplier && form.value.supplier.length > 255) {
    errors.value.supplier = 'Le fournisseur ne doit pas dépasser 255 caractères.'
  }
  if (form.value.status && !statuses.includes(form.value.status as typeof statuses[number])) {
    errors.value.status = 'Le statut doit être l’un des suivants : ' + statuses.join(', ')
  }
  if (form.value.notes && form.value.notes.length > 1000) {
    errors.value.notes = 'Les notes ne doivent pas dépasser 1000 caractères.'
  }
  return Object.keys(errors.value).length === 0
}, 300)

// Validation immédiate pour le montant
const validateAmount = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target) {
    const value = parseFloat(target.value)
    if (value <= 0 && mode.value === 'manual') {
      errors.value.amount = 'Le montant doit être supérieur à 0.'
    } else {
      delete errors.value.amount
    }
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return

  isProcessing.value = true
  const result = await expenseStore.updateExpense(form.value.id, {
    id: form.value.id,
    description: form.value.description,
    amount: form.value.amount,
    category: form.value.category,
    invoice_date: form.value.invoice_date,
    currency: form.value.currency,
    supplier: form.value.supplier,
    notes: form.value.notes
  })
  if (result) {
    if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
    router.push({ path: '/expenses', query: { success: 'Dépense mise à jour avec succès' } })
  } else if (expenseStore.error) {
    errors.value.general = expenseStore.error
  }
  isProcessing.value = false
}

const removePicture = () => {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
  form.value.picture = null
  picturePreview.value = null
  delete errors.value.picture
  form.value.supplier = ''
  form.value.amount = 0
  form.value.currency = 'USD'
  form.value.invoice_date = new Date().toISOString().split('T')[0]
  form.value.description = ''
  validateForm()
}

const handleOcrUpload = async (file: File) => {
  isProcessing.value = true
  const result = await expenseStore.processReceiptOCR(file)
  if (result?.data) {
    form.value.supplier = result.data.supplier || ''
    form.value.amount = result.data.amount || 0
    form.value.currency = result.data.currency || 'USD'
    form.value.invoice_date = result.data.invoice_date || new Date().toISOString().split('T')[0]
    form.value.description = result.data.description || ''
    form.value.picture = file
    if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
    objectUrl.value = URL.createObjectURL(file)
    picturePreview.value = objectUrl.value
  } else if (expenseStore.error) {
    errors.value.picture = expenseStore.error
  }
  isProcessing.value = false
  validateForm()
}

onMounted(async () => {
  const expenseId = route.params.id as string
  const parsedId = parseInt(expenseId)
  if (isNaN(parsedId)) {
    expenseStore.error = 'ID de dépense invalide'
    return
  }

  isProcessing.value = true
  const loaded = await expenseStore.fetchExpense(parsedId)
  if (loaded) {
    const expenseData = expenseStore.currentExpense
    if (expenseData) {
      form.value = {
        id: expenseData.id,
        description: expenseData.description,
        amount: expenseData.amount,
        category: expenseData.category,
        invoice_date: expenseData.invoice_date || new Date().toISOString().split('T')[0],
        currency: expenseData.currency,
        supplier: expenseData.supplier || '',
        status: expenseData.status,
        notes: expenseData.notes || '',
        picture: null
      }
      picturePreview.value = expenseData.picture_path || null
    }
  }
  isProcessing.value = false
})

watch(() => expenseStore.error, (newError) => {
  if (newError) errors.value.general = newError
})

watch(form, (newForm) => {
  validateForm()
}, { deep: true })
</script>

<style scoped>
.preview-container {
  @apply relative w-full max-w-md mx-auto mt-4;
}
.preview-image {
  @apply w-full h-48 object-cover rounded-lg shadow-md transition-transform duration-300 hover:scale-105;
}
.preview-pdf {
  @apply w-full h-48 bg-gray-200 flex items-center justify-center rounded-lg shadow-md text-gray-600 text-lg;
}
.remove-button {
  @apply absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors;
}
</style>
