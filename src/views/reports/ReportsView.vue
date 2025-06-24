<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Rapports</h1>
        <p class="text-gray-600">Générez et exportez vos rapports financiers</p>
      </div>
      <button @click="resetFilters" class="text-sm text-blue-600 hover:text-blue-800">Réinitialiser les filtres</button>
    </div>

    <!-- Filters -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Filtres du rapport</h3>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label for="start-date" class="form-label">Date de début</label>
            <input id="start-date" v-model="filters.start_date" type="date" class="form-input" required aria-required="true" />
          </div>
          <div>
            <label for="end-date" class="form-label">Date de fin</label>
            <input id="end-date" v-model="filters.end_date" type="date" class="form-input" required aria-required="true" />
          </div>
          <div>
            <label for="client-id" class="form-label">Client</label>
            <select id="client-id" v-model="filters.client_id" class="form-input" aria-label="Sélectionner un client">
              <option value="">Tous les clients</option>
              <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
                {{ client.name }}
              </option>
            </select>
          </div>
          <div>
            <label for="category" class="form-label">Catégorie de dépense</label>
            <select id="category" v-model="filters.category" class="form-input" aria-label="Sélectionner une catégorie">
              <option value="">Toutes les catégories</option>
              <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="mt-6 flex items-center space-x-4">
          <button @click="generateReport" :disabled="reportStore.loading" class="btn-primary">
            <span v-if="reportStore.loading" class="flex items-center">
              <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Génération...
            </span>
            <span v-else>Générer le rapport</span>
          </button>
          <div v-if="reportStore.reportData" class="flex items-center space-x-2">
            <button @click="exportPDF" class="btn-secondary">
              <DocumentArrowDownIcon class="h-5 w-5 mr-2" /> Export PDF
            </button>
            <button @click="exportExcel" class="btn-secondary">
              <TableCellsIcon class="h-5 w-5 mr-2" /> Export Excel
            </button>
            <button @click="showEmailModal = true" class="btn-secondary">
              <EnvelopeIcon class="h-5 w-5 mr-2" /> Envoyer par email
            </button>
          </div>
        </div>
        <p v-if="reportStore.error" class="mt-2 text-red-600 text-sm">{{ reportStore.error }}</p>
      </div>
    </div>

    <!-- Report Results -->
    <div v-if="reportStore.reportData" class="space-y-6">
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="card">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Revenus</p>
                <p class="text-2xl font-bold text-green-600">
                  {{ formatCurrency(reportStore.reportData.summary?.revenue ?? 0) }}
                </p>
              </div>
              <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <ArrowTrendingUpIcon class="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Dépenses</p>
                <p class="text-2xl font-bold text-red-600">
                  {{ formatCurrency(reportStore.reportData.summary?.expenses ?? 0) }}
                </p>
              </div>
              <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <ArrowTrendingDownIcon class="h-6 w-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Profit</p>
                <p class="text-2xl font-bold" :class="reportStore.reportData.summary?.profit >= 0 ? 'text-green-600' : 'text-red-600'">
                  {{ formatCurrency(reportStore.reportData.summary?.profit ?? 0) }}
                </p>
              </div>
              <div class="h-12 w-12 rounded-lg flex items-center justify-center"
                   :class="reportStore.reportData.summary?.profit >= 0 ? 'bg-green-100' : 'bg-red-100'">
                <CurrencyDollarIcon class="h-6 w-6"
                                   :class="reportStore.reportData.summary?.profit >= 0 ? 'text-green-600' : 'text-red-600'" />
              </div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Marge</p>
                <p class="text-2xl font-bold" :class="reportStore.reportData.summary?.profit_margin >= 0 ? 'text-green-600' : 'text-red-600'">
                  {{ (reportStore.reportData.summary?.profit_margin ?? 0).toFixed(1) }}%
                </p>
              </div>
              <div class="h-12 w-12 rounded-lg flex items-center justify-center"
                   :class="reportStore.reportData.summary?.profit_margin >= 0 ? 'bg-green-100' : 'bg-red-100'">
                <ChartBarIcon class="h-6 w-6"
                             :class="reportStore.reportData.summary?.profit_margin >= 0 ? 'text-green-600' : 'text-red-600'" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Reports -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card">
          <div class="card-header">
            <h3 class="text-lg font-medium text-gray-900">Rapport des factures</h3>
          </div>
          <div class="card-body">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Total des factures:</span>
                <span class="text-lg font-bold text-gray-900">{{ reportStore.reportData.invoices?.count ?? 0 }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Montant total:</span>
                <span class="text-lg font-bold text-gray-900">{{ formatCurrency(reportStore.reportData.invoices?.total ?? 0) }}</span>
              </div>
              <div class="mt-4">
                <h4 class="text-sm font-medium text-gray-700 mb-2">Par statut:</h4>
                <div class="space-y-2">
                  <div v-for="(data, status) in reportStore.reportData.invoices?.by_status ?? {}" :key="status"
                       class="flex justify-between items-center text-sm">
                    <span class="capitalize">{{ getStatusLabel(status) }}:</span>
                    <span>{{ data?.count ?? 0 }} ({{ formatCurrency(data?.total ?? 0) }})</span>
                  </div>
                </div>
              </div>
              <div class="mt-4">
                <h4 class="text-sm font-medium text-gray-700 mb-2">Par client:</h4>
                <div class="space-y-2 max-h-32 overflow-y-auto">
                  <div v-for="client in reportStore.reportData.invoices?.by_client ?? []" :key="client.client_name"
                       class="flex justify-between items-center text-sm">
                    <span>{{ client.client_name }}</span>
                    <span>{{ client.count ?? 0 }} ({{ formatCurrency(client.total ?? 0) }})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="text-lg font-medium text-gray-900">Rapport des dépenses</h3>
          </div>
          <div class="card-body">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Total des dépenses:</span>
                <span class="text-lg font-bold text-gray-900">{{ reportStore.reportData.expenses?.count ?? 0 }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Montant total:</span>
                <span class="text-lg font-bold text-gray-900">{{ formatCurrency(reportStore.reportData.expenses?.total ?? 0) }}</span>
              </div>
              <div class="mt-4">
                <h4 class="text-sm font-medium text-gray-700 mb-2">Par catégorie:</h4>
                <div class="space-y-2">
                  <div v-for="(data, category) in reportStore.reportData.expenses?.by_category ?? {}" :key="category"
                       class="flex justify-between items-center text-sm">
                    <span>{{ getCategoryName(category) }}:</span>
                    <span>{{ data?.count ?? 0 }} ({{ formatCurrency(data?.total ?? 0) }})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Email Modal -->
    <div v-if="showEmailModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showEmailModal = false" aria-hidden="true"></div>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Envoyer le rapport par email</h3>
                <div class="space-y-4">
                  <div>
                    <label for="email-recipients" class="form-label">Destinataires (séparés par des virgules)</label>
                    <textarea id="email-recipients" v-model="emailRecipients" rows="3" class="form-input" placeholder="email1@example.com, email2@example.com" required aria-required="true"></textarea>
                  </div>
                  <div>
                    <label for="email-format" class="form-label">Format</label>
                    <select id="email-format" v-model="emailFormat" class="form-input" aria-label="Sélectionner un format">
                      <option value="pdf">PDF</option>
                      <option value="excel">Excel</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button type="button" @click="sendEmail" :disabled="reportStore.loading" class="btn-primary mr-3">
              <span v-if="reportStore.loading" class="flex items-center">
                <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Envoi...
              </span>
              <span v-else>Envoyer</span>
            </button>
            <button type="button" @click="showEmailModal = false" class="btn-secondary">Annuler</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useReportStore } from '../../stores/reports'
import { useClientStore } from '../../stores/clients'
import { useExpenseStore } from '../../stores/expenses'
import {
  DocumentArrowDownIcon,
  TableCellsIcon,
  EnvelopeIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CurrencyDollarIcon,
  ChartBarIcon
} from '@heroicons/vue/24/outline'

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
  const labels = {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    overdue: 'Échue'
  }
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
    await Promise.all([
      clientStore.fetchClients(),
      expenseStore.fetchExpenses()
    ])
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
.card {
  @apply bg-white shadow rounded-lg overflow-hidden;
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
  @apply w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent;
}
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500;
}
.btn-secondary {
  @apply inline-flex items-center px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500;
}
</style>