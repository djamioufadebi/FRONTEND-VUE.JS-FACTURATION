<template>
  <div class="space-y-6">
    <ReportHeader @reset-filters="resetFilters" />
    <ReportFilters
      v-model:filters="filters"
      :clients="clientStore.clients"
      :categories="expenseStore.categories"
      :loading="reportStore.loading"
      :has-report="!!reportStore.reportData"
      @generate-report="generateReport"
      @export-pdf="exportPDF"
      @export-excel="exportExcel"
      @show-email-modal="showEmailModal = true"
    />
    <ReportSummary v-if="reportStore.reportData" :report-data="reportStore.reportData" />
    <ReportDetails v-if="reportStore.reportData" :report-data="reportStore.reportData" />
    <EmailModal
      v-model:show="showEmailModal"
      :loading="reportStore.loading"
      @send-email="sendEmail"
      v-model:recipients="emailRecipients"
      v-model:format="emailFormat"
    />
    <p v-if="reportStore.error" class="mt-2 text-red-600 text-sm">{{ reportStore.error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useReportStore } from '../../stores/reports'
import { useClientStore } from '../../stores/clients'
import { useExpenseStore } from '../../stores/expenses'
import ReportHeader from '../../components/reports/ReportHeader.vue'
import ReportFilters from '../../components/reports/ReportFilters.vue'
import ReportSummary from '../../components/reports/ReportSummary.vue'
import ReportDetails from '../../components/reports/ReportDetails.vue'
import EmailModal from '../../components/reports/EmailModal.vue'

const reportStore = useReportStore()
const clientStore = useClientStore()
const expenseStore = useExpenseStore()

const filters = reactive({
  start_date: '',
  end_date: '',
  client_id: '',
  category: '',
})

const showEmailModal = ref(false)
const emailRecipients = ref('')
const emailFormat = ref<'pdf' | 'excel'>('pdf')

const resetFilters = () => {
  filters.start_date = ''
  filters.end_date = ''
  filters.client_id = ''
  filters.category = ''
  reportStore.clearReportData()
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
}

const getStatusLabel = (status: string) => {
  const labels = { draft: 'Brouillon', sent: 'Envoyée', paid: 'Payée', overdue: 'Échue' }
  return labels[status as keyof typeof labels] || status
}

const getCategoryName = (categoryId: string) => {
  const category = expenseStore.categories.find(c => c.id === categoryId)
  return category?.name || categoryId
}

const generateReport = async () => {
  if (!filters.start_date || !filters.end_date) {
    reportStore.error = 'Veuillez sélectionner une date de début et de fin.'
    return
  }
  reportStore.error = ''
  try {
    await reportStore.generateReport(filters)
  } catch (error) {
    reportStore.error = 'Erreur lors de la génération du rapport. Veuillez réessayer.'
    console.error(error)
  }
}

const exportPDF = async () => {
  try {
    await reportStore.exportReportPDF(filters)
  } catch (error) {
    reportStore.error = 'Erreur lors de l\'export PDF. Veuillez réessayer.'
    console.error(error)
  }
}

const exportExcel = async () => {
  try {
    await reportStore.exportReportExcel(filters)
  } catch (error) {
    reportStore.error = 'Erreur lors de l\'export Excel. Veuillez réessayer.'
    console.error(error)
  }
}

const sendEmail = async () => {
  const recipients = emailRecipients.value.split(',').map(email => email.trim()).filter(email => email)
  if (recipients.length === 0) {
    reportStore.error = 'Veuillez saisir au moins un destinataire.'
    return
  }
  reportStore.error = ''
  try {
    const result = await reportStore.sendReportByEmail(filters, recipients, emailFormat.value)
    if (result) {
      showEmailModal.value = false
      emailRecipients.value = ''
      alert('Rapport envoyé avec succès !')
    }
  } catch (error) {
    reportStore.error = 'Erreur lors de l\'envoi de l\'email. Veuillez réessayer.'
    console.error(error)
  }
}

onMounted(async () => {
  try {
    await Promise.all([clientStore.fetchClients(), expenseStore.fetchExpenses()])
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    filters.start_date = startOfMonth.toISOString().split('T')[0]
    filters.end_date = now.toISOString().split('T')[0]
  } catch (error) {
    reportStore.error = 'Erreur lors du chargement des données initiales.'
    console.error(error)
  }
})
</script>

<style scoped>
.card { @apply bg-white shadow rounded-lg overflow-hidden; }
.card-header { @apply px-6 py-4 border-b border-gray-200; }
.card-body { @apply px-6 py-4; }
.form-label { @apply block text-sm font-medium text-gray-700 mb-1; }
.form-input { @apply w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent; }
.btn-primary { @apply inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500; }
.btn-secondary { @apply inline-flex items-center px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500; }
</style>
