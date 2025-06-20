<template>
  <div class="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <CreateExpenseHeader />
    <div
      class="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-xl">
      <div class="p-8">
        <ModeSelector v-model:mode="mode" />
        <form @submit.prevent="handleSubmit" class="space-y-8">
          <ExpenseFormSection
            v-model:form="form"
            :errors="errors"
            :is-processing="isProcessing"
            @validate-amount="validateAmount"
          />
          <UploadSection
            :mode="mode"
            :is-processing="isProcessing"
            :picture-preview="picturePreview"
            :errors="errors"
            @picture-upload="handlePictureUpload"
            @remove-picture="removePicture"
          />
          <ErrorMessage :error="expenseStore.error" />
          <FormActions :is-processing="isProcessing" />
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useExpenseStore } from '../../stores/expenses'
import { PhotoIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import CreateExpenseHeader from '../../components/expenses/CreateExpenseHeader.vue'
import ModeSelector from '../../components/expenses/ModeSelector.vue'
import ExpenseFormSection from '../../components/expenses/ExpenseFormSection.vue'
import UploadSection from '../../components/expenses/UploadSection.vue'
import ErrorMessage from '../../components/expenses/ErrorMessage.vue'
import FormActions from '../../components/expenses/FormActions.vue'

const router = useRouter()
const route = useRoute()
const expenseStore = useExpenseStore()

const mode = ref<'manual' | 'auto'>('manual')
const isProcessing = ref(false)
const form = reactive({
  description: '',
  amount: 0,
  category: '',
  invoice_date: new Date().toISOString().split('T')[0],
  currency: 'USD',
  supplier: '',
  status: '',
  notes: '',
  picture: null as File | null
})

const errors = ref<{ [key: string]: string }>({})
const picturePreview = ref<string | null>(null)

const statuses = ['draft', 'pending', 'approved', 'paid', 'rejected'] as const

const validateForm = () => {
  errors.value = {}
  if (!form.description?.trim() && mode.value === 'manual') {
    errors.value.description = 'La description est requise.'
  } else if (form.description.length > 1000) {
    errors.value.description = 'La description ne doit pas dépasser 1000 caractères.'
  }
  if ((!form.amount || form.amount <= 0) && mode.value === 'manual') {
    errors.value.amount = 'Le montant doit être supérieur à 0.'
  }
  if (!form.category && mode.value === 'manual') {
    errors.value.category = 'La catégorie est requise.'
  }
  if (!form.invoice_date && mode.value === 'manual') {
    errors.value.invoice_date = 'La date est requise.'
  } else if (new Date(form.invoice_date) > new Date()) {
    errors.value.invoice_date = 'La date doit être aujourd’hui ou antérieure.'
  }
  if (form.currency && form.currency.length > 3) {
    errors.value.currency = 'La devise doit être au format ISO 4217 (ex. "USD", "EUR").'
  }
  if (form.supplier && form.supplier.length > 255) {
    errors.value.supplier = 'Le fournisseur ne doit pas dépasser 255 caractères.'
  }
  if (form.status && !statuses.includes(form.status as typeof statuses[number])) {
    errors.value.status = 'Le statut doit être l’un des suivants : ' + statuses.join(', ')
  }
  if (form.notes && form.notes.length > 1000) {
    errors.value.notes = 'Les notes ne doivent pas dépasser 1000 caractères.'
  }
  return Object.keys(errors.value).length === 0
}

const isImage = (url: string) => /\.(jpg|jpeg|png)$/.test(url.toLowerCase())

const handlePictureUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (file) {
    if (file.size > 2 * 1024 * 1024) {
      errors.value.picture = 'La taille du fichier ne doit pas dépasser 2MB.'
      return
    }
    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
      errors.value.picture = 'Le fichier doit être une image (JPEG, PNG) ou un PDF.'
      return
    }

    isProcessing.value = true
    form.picture = file
    const reader = new FileReader()
    reader.onload = (e) => {
      picturePreview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)

    try {
      const formData = new FormData()
      formData.append('picture', file)
      const ocrResult = await expenseStore.processReceiptOCR(file)
      if (ocrResult) {
        form.description = ocrResult.description || form.description
        form.amount = ocrResult.amount || form.amount
        form.supplier = ocrResult.supplier || form.supplier
        form.invoice_date = ocrResult.invoice_date || form.invoice_date
        form.currency = ocrResult.currency || form.currency
      }
    } catch (error) {
      errors.value.picture = 'Erreur lors de l\'analyse de la facture.'
    } finally {
      isProcessing.value = false
    }
  }
}

const removePicture = () => {
  form.picture = null
  picturePreview.value = null
  delete errors.value.picture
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

const validateAmount = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = parseFloat(target.value)
  if (value <= 0 && mode.value === 'manual') {
    errors.value.amount = 'Le montant doit être supérieur à 0.'
  } else {
    delete errors.value.amount
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return

  isProcessing.value = true
  const formData = new FormData()
  formData.append('description', form.description || '')
  formData.append('amount', form.amount.toString())
  formData.append('category', form.category)
  formData.append('invoice_date', form.invoice_date)
  formData.append('currency', form.currency || 'USD')
  formData.append('supplier', form.supplier || '')
  formData.append('status', form.status || '')
  formData.append('notes', form.notes || '')
  if (form.picture) formData.append('picture', form.picture)

  try {
    const expense = await expenseStore.createExpense(formData)
    if (expense) {
      router.push('/expenses')
    }
  } catch (error: any) {
    if (error.response?.status === 422) {
      errors.value = error.response.data.errorsList || {}
      expenseStore.error = error.response.data.message || 'Erreur de validation'
    } else {
      expenseStore.error = 'Une erreur est survenue lors de la création.'
    }
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  if (route.query.description) form.description = route.query.description as string
  if (route.query.amount) form.amount = parseFloat(route.query.amount as string)
  if (route.query.supplier) form.supplier = route.query.supplier as string
  if (route.query.date) form.invoice_date = route.query.date as string
})
</script>