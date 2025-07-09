<!-- <template>
    <div class="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <CreateExpenseHeader />
      <div class="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-xl">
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
            <ErrorMessage :error="expenseStore.error" />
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
  const errors = ref<{ [key: string]: string }>({})
  const picturePreview = ref<string | null>(null)

  // Synchronisation de form avec expenseStore.formData
  const form = ref({
    description: expenseStore.formData.description,
    amount: expenseStore.formData.amount,
    category: expenseStore.formData.category,
    invoice_date: expenseStore.formData.invoice_date,
    currency: expenseStore.formData.currency,
    supplier: expenseStore.formData.supplier,
    status: expenseStore.formData.status,
    notes: expenseStore.formData.notes
  })

  watch(form, (newForm) => {
    expenseStore.formData.description = newForm.description
    expenseStore.formData.amount = newForm.amount
    expenseStore.formData.category = newForm.category
    expenseStore.formData.invoice_date = newForm.invoice_date
    expenseStore.formData.currency = newForm.currency
    expenseStore.formData.supplier = newForm.supplier
    expenseStore.formData.status = newForm.status
    expenseStore.formData.notes = newForm.notes
  }, { deep: true })

  const statuses = ['draft', 'pending', 'approved', 'paid', 'rejected'] as const

  const validateForm = () => {
    errors.value = {}
    if (!expenseStore.formData.description?.trim() && mode.value === 'manual') {
      errors.value.description = 'La description est requise.'
    } else if (expenseStore.formData.description.length > 1000) {
      errors.value.description = 'La description ne doit pas dépasser 1000 caractères.'
    }
    if ((!expenseStore.formData.amount || expenseStore.formData.amount <= 0) && mode.value === 'manual') {
      errors.value.amount = 'Le montant doit être supérieur à 0.'
    }
    if (!expenseStore.formData.category && mode.value === 'manual') {
      errors.value.category = 'La catégorie est requise.'
    }
    if (!expenseStore.formData.invoice_date && mode.value === 'manual') {
      errors.value.invoice_date = 'La date est requise.'
    } else if (new Date(expenseStore.formData.invoice_date) > new Date()) {
      errors.value.invoice_date = 'La date doit être aujourd’hui ou antérieure.'
    }
    if (expenseStore.formData.currency && expenseStore.formData.currency.length > 3) {
      errors.value.currency = 'La devise doit être au format ISO 4217 (ex. "USD", "EUR").'
    }
    if (expenseStore.formData.supplier && expenseStore.formData.supplier.length > 255) {
      errors.value.supplier = 'Le fournisseur ne doit pas dépasser 255 caractères.'
    }
    if (expenseStore.formData.status && !statuses.includes(expenseStore.formData.status as typeof statuses[number])) {
      errors.value.status = 'Le statut doit être l’un des suivants : ' + statuses.join(', ')
    }
    if (expenseStore.formData.notes && expenseStore.formData.notes.length > 1000) {
      errors.value.notes = 'Les notes ne doivent pas dépasser 1000 caractères.'
    }
    return Object.keys(errors.value).length === 0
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

  const handleOcrUpload = (data: { description?: string; amount?: number; supplier?: string; invoice_date?: string }) => {
    if (data.description) expenseStore.formData.description = data.description
    if (data.amount) expenseStore.formData.amount = data.amount
    if (data.supplier) expenseStore.formData.supplier = data.supplier
    if (data.invoice_date) expenseStore.formData.invoice_date = data.invoice_date
    picturePreview.value = null // Réinitialiser si nécessaire après traitement
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    isProcessing.value = true
    const result = await expenseStore.createExpense()
    if (result) {
      router.push('/expenses')
    } else if (expenseStore.error) {
      errors.value = { general: expenseStore.error }
    }
    isProcessing.value = false
  }

  const removePicture = () => {
    expenseStore.formData.picture = null
    picturePreview.value = null
    delete errors.value.picture
    expenseStore.formData.supplier = ''
    expenseStore.formData.amount = 0
    expenseStore.formData.currency = 'USD'
    expenseStore.formData.invoice_date = new Date().toISOString().split('T')[0]
    expenseStore.formData.description = ''
  }

  onMounted(() => {
    console.log(expenseStore.formData)
    if (route.query.description) expenseStore.formData.description = route.query.description as string
    if (route.query.amount) expenseStore.formData.amount = parseFloat(route.query.amount as string)
    if (route.query.supplier) expenseStore.formData.supplier = route.query.supplier as string
    if (route.query.date) expenseStore.formData.invoice_date = route.query.date as string
  })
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
  </style> -->

<template>
    <div class="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <CreateExpenseHeader @update:show-camera-modal="handleCameraModalUpdate" />
      <div class="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-xl">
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
            <ErrorMessage :error="expenseStore.error" />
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
  const errors = ref<{ [key: string]: string }>({})
  const picturePreview = ref<string | null>(null)

  const form = ref({
    description: expenseStore.formData.description,
    amount: expenseStore.formData.amount,
    category: expenseStore.formData.category,
    invoice_date: expenseStore.formData.invoice_date,
    currency: expenseStore.formData.currency,
    supplier: expenseStore.formData.supplier,
    status: expenseStore.formData.status,
    notes: expenseStore.formData.notes
  })

  watch(form, (newForm) => {
    expenseStore.formData.description = newForm.description
    expenseStore.formData.amount = newForm.amount
    expenseStore.formData.category = newForm.category
    expenseStore.formData.invoice_date = newForm.invoice_date
    expenseStore.formData.currency = newForm.currency
    expenseStore.formData.supplier = newForm.supplier
    expenseStore.formData.status = newForm.status
    expenseStore.formData.notes = newForm.notes
  }, { deep: true })

  const statuses = ['draft', 'pending', 'approved', 'paid', 'rejected'] as const

  const validateForm = () => {
    errors.value = {}
    if (!expenseStore.formData.description?.trim() && mode.value === 'manual') {
      errors.value.description = 'La description est requise.'
    } else if (expenseStore.formData.description.length > 1000) {
      errors.value.description = 'La description ne doit pas dépasser 1000 caractères.'
    }
    if ((!expenseStore.formData.amount || expenseStore.formData.amount <= 0) && mode.value === 'manual') {
      errors.value.amount = 'Le montant doit être supérieur à 0.'
    }
    if (!expenseStore.formData.category && mode.value === 'manual') {
      errors.value.category = 'La catégorie est requise.'
    }
    if (!expenseStore.formData.invoice_date && mode.value === 'manual') {
      errors.value.invoice_date = 'La date est requise.'
    } else if (new Date(expenseStore.formData.invoice_date) > new Date()) {
      errors.value.invoice_date = 'La date doit être aujourd’hui ou antérieure.'
    }
    if (expenseStore.formData.currency && expenseStore.formData.currency.length > 3) {
      errors.value.currency = 'La devise doit être au format ISO 4217 (ex. "USD", "EUR").'
    }
    if (expenseStore.formData.supplier && expenseStore.formData.supplier.length > 255) {
      errors.value.supplier = 'Le fournisseur ne doit pas dépasser 255 caractères.'
    }
    if (expenseStore.formData.status && !statuses.includes(expenseStore.formData.status as typeof statuses[number])) {
      errors.value.status = 'Le statut doit être l’un des suivants : ' + statuses.join(', ')
    }
    if (expenseStore.formData.notes && expenseStore.formData.notes.length > 1000) {
      errors.value.notes = 'Les notes ne doivent pas dépasser 1000 caractères.'
    }
    return Object.keys(errors.value).length === 0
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

  const handleOcrUpload = (data: { description?: string; amount?: number; supplier?: string; invoice_date?: string; picture?: string }) => {
    if (data.description) expenseStore.formData.description = data.description
    if (data.amount) expenseStore.formData.amount = data.amount
    if (data.supplier) expenseStore.formData.supplier = data.supplier
    if (data.invoice_date) expenseStore.formData.invoice_date = data.invoice_date
    picturePreview.value = data.picture || null // Mettre à jour picturePreview si une image est fournie
  }

  const handleCameraModalUpdate = (payload: { showCameraModal: boolean; data?: { picture: string } }) => {
    showCameraModal.value = payload.showCameraModal
    if (payload.data?.picture) {
      picturePreview.value = payload.data.picture
      // Placeholder pour l'OCR : ici, vous devriez appeler une API pour analyser l'image
      // Exemple : envoyer picturePreview.value à une API OCR et mettre à jour handleOcrUpload avec les résultats
      // Pour l'instant, on stocke juste l'image
      handleOcrUpload({ picture: payload.data.picture }) // Utilisation sécurisée avec le nouveau type
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    isProcessing.value = true
    const result = await expenseStore.createExpense()
    if (result) {
      router.push('/expenses')
    } else if (expenseStore.error) {
      errors.value = { general: expenseStore.error }
    }
    isProcessing.value = false
  }

  const removePicture = () => {
    expenseStore.formData.picture = null
    picturePreview.value = null
    delete errors.value.picture
    expenseStore.formData.supplier = ''
    expenseStore.formData.amount = 0
    expenseStore.formData.currency = 'USD'
    expenseStore.formData.invoice_date = new Date().toISOString().split('T')[0]
    expenseStore.formData.description = ''
  }

  const showCameraModal = ref(false)

  onMounted(() => {
    console.log(expenseStore.formData)
    if (route.query.description) expenseStore.formData.description = route.query.description as string
    if (route.query.amount) expenseStore.formData.amount = parseFloat(route.query.amount as string)
    if (route.query.supplier) expenseStore.formData.supplier = route.query.supplier as string
    if (route.query.date) expenseStore.formData.invoice_date = route.query.date as string
  })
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