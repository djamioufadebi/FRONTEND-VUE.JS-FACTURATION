<template>
  <div class="invoices-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-info">
          <h1 class="page-title">Gestion des factures</h1>
          <p class="page-subtitle">Créez, gérez et suivez vos factures</p>
        </div>

        <div class="header-actions">
          <button
            @click="invoicesStore.showSpontaneousModal = true"
            class="btn btn-outline"
          >
            <FileText class="w-4 h-4 mr-2" />
            Facture spontanée
          </button>
          <button
            @click="createFromTimesheet"
            class="btn btn-primary"
          >
            <Clock class="w-4 h-4 mr-2" />
            Depuis feuille de temps
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon revenue">
            <DollarSign class="w-6 h-6" />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ formatCurrency(invoicesStore.totalRevenue) }}</div>
            <div class="stat-label">Revenus totaux</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon pending">
            <Clock class="w-6 h-6" />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ invoicesStore.pendingInvoices.length }}</div>
            <div class="stat-label">En attente</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon overdue">
            <AlertTriangle class="w-6 h-6" />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ invoicesStore.overdueInvoices.length }}</div>
            <div class="stat-label">En retard</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon total">
            <FileText class="w-6 h-6" />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ invoicesStore.invoices.length }}</div>
            <div class="stat-label">Total factures</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-card">
      <div class="filters-grid">
        <div class="filter-group">
          <label class="filter-label">Recherche</label>
          <div class="search-input-wrapper">
            <Search class="search-icon" />
            <input
              v-model="filters.search"
              type="text"
              placeholder="Numéro de facture, client..."
              class="search-input"
              @input="applyFilters"
            />
          </div>
        </div>

        <div class="filter-group">
          <label class="filter-label">Statut</label>
          <select v-model="filters.status" @change="applyFilters" class="filter-select">
            <option value="">Tous les statuts</option>
            <option value="draft">Brouillon</option>
            <option value="sent">Envoyée</option>
            <option value="paid">Payée</option>
            <option value="overdue">En retard</option>
            <option value="canceled">Annulée</option>
          </select>
        </div>

        <div class="filter-group">
          <label class="filter-label">Client</label>
          <select v-model="filters.client_id" @change="applyFilters" class="filter-select">
            <option value="">Tous les clients</option>
            <option
              v-for="client in clientsStore.clients"
              :key="client.id"
              :value="client.id"
            >
              {{ client.name }}
            </option>
          </select>
        </div>

        <div class="filter-group">
          <label class="filter-label">Période</label>
          <select v-model="filters.period" @change="applyFilters" class="filter-select">
            <option value="">Toutes les périodes</option>
            <option value="this_month">Ce mois</option>
            <option value="last_month">Mois dernier</option>
            <option value="this_quarter">Ce trimestre</option>
            <option value="this_year">Cette année</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Invoices Table -->
    <div class="invoices-table-card">
      <div class="table-header">
        <h3 class="section-title">Liste des factures</h3>
        <div class="table-actions">
          <button @click="exportAll" class="btn btn-outline btn-sm">
            <Download class="w-4 h-4 mr-2" />
            Exporter tout
          </button>
        </div>
      </div>

      <div class="table-container">
        <table class="invoices-table">
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Client</th>
              <th>Date</th>
              <th>Échéance</th>
              <th>Montant HT</th>
              <th>Montant TTC</th>
              <th>Statut</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="invoice in filteredInvoices" :key="invoice.id" class="invoice-row">
              <td class="invoice-number">
                <span class="font-mono">{{ invoice.invoice_number }}</span>
              </td>
              <td class="client-info">
                <div class="client-name">{{ invoice.client_name }}</div>
                <div class="client-email">{{ invoice.client_email }}</div>
              </td>
              <td class="invoice-date">
                {{ formatDate(invoice.invoice_date) }}
              </td>
              <td class="due-date">
                <span :class="getDueDateClass(invoice)">
                  {{ formatDate(invoice.due_date) }}
                </span>
              </td>
              <td class="amount-ht">
                {{ formatCurrency(invoice.total_ht) }}
              </td>
              <td class="amount-ttc">
                <span class="font-semibold">{{ formatCurrency(invoice.total_ttc) }}</span>
              </td>
              <td class="status">
                <span :class="getStatusClass(invoice.status)">
                  {{ getStatusLabel(invoice.status) }}
                </span>
              </td>
              <td class="type">
                <span :class="getTypeClass(invoice.spontaneous)">
                  {{ invoice.spontaneous ? 'Spontanée' : 'Feuille de temps' }}
                </span>
              </td>
              <td class="actions">
                <div class="action-buttons">
                  <button
                    @click="viewInvoice(invoice)"
                    class="action-btn view-btn"
                    title="Voir"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="editInvoice(invoice)"
                    class="action-btn edit-btn"
                    title="Modifier"
                    v-if="invoice.status === 'draft'"
                  >
                    <Edit class="w-4 h-4" />
                  </button>
                  <button
                    @click="exportPDF(invoice)"
                    class="action-btn pdf-btn"
                    title="Export PDF"
                  >
                    <FileText class="w-4 h-4" />
                  </button>
                  <button
                    @click="sendByEmail(invoice)"
                    class="action-btn email-btn"
                    title="Envoyer par email"
                    v-if="invoice.status !== 'paid'"
                  >
                    <Mail class="w-4 h-4" />
                  </button>
                  <button
                    @click="markAsPaid(invoice)"
                    class="action-btn paid-btn"
                    title="Marquer comme payée"
                    v-if="invoice.status === 'sent'"
                  >
                    <Check class="w-4 h-4" />
                  </button>
                  <button
                    @click="deleteInvoice(invoice)"
                    class="action-btn delete-btn"
                    title="Supprimer"
                    v-if="invoice.status === 'draft'"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-if="filteredInvoices.length === 0" class="empty-state">
        <div class="empty-icon">
          <FileText class="w-12 h-12 text-gray-400" />
        </div>
        <h3 class="empty-title">Aucune facture trouvée</h3>
        <p class="empty-description">
          Commencez par créer votre première facture
        </p>
        <button
          @click="invoicesStore.showSpontaneousModal = true"
          class="btn btn-primary"
        >
          <Plus class="w-4 h-4 mr-2" />
          Créer une facture
        </button>
      </div>
    </div>

    <!-- Spontaneous Invoice Modal -->
    <SpontaneousInvoiceModal
      v-if="invoicesStore.showSpontaneousModal"
      @close="invoicesStore.showSpontaneousModal = false"
      @save="handleSpontaneousInvoice"
    />

    <!-- Invoice Detail Modal -->
    <InvoiceDetailModal
      v-if="showDetailModal"
      :invoice="selectedInvoice"
      @close="showDetailModal = false"
      @update="handleInvoiceUpdate"
    />

    <!-- Email Modal -->
    <EmailInvoiceModal
      v-if="showEmailModal"
      :invoice="selectedInvoice"
      @close="showEmailModal = false"
      @send="handleSendEmail"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { format, parseISO, isAfter } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  FileText,
  Clock,
  DollarSign,
  AlertTriangle,
  Search,
  Download,
  Eye,
  Edit,
  Mail,
  Check,
  Trash2,
  Plus
} from 'lucide-vue-next'
import { useInvoicesStore } from '@/stores/invoices'
import { useClientsStore } from '@/stores/clients'
import { useTimesheetsStore } from '@/stores/timesheets'
import SpontaneousInvoiceModal from '@/components/SpontaneousInvoiceModal.vue'
import InvoiceDetailModal from '@/components/InvoiceDetailModal.vue'
import EmailInvoiceModal from '@/components/EmailInvoiceModal.vue'
import type { Invoice } from '@/stores/invoices'

const invoicesStore = useInvoicesStore()
const clientsStore = useClientsStore()
const timesheetsStore = useTimesheetsStore()

const showDetailModal = ref(false)
const showEmailModal = ref(false)
const selectedInvoice = ref<Invoice | null>(null)

const filters = reactive({
  search: '',
  status: '',
  client_id: '',
  period: '',
  date_from: '',
  date_to: ''
})

const filteredInvoices = computed(() => {
  let filtered = invoicesStore.invoices

  if (filters.search) {
    const search = filters.search.toLowerCase()
    filtered = filtered.filter(invoice =>
      invoice.invoice_number?.toLowerCase().includes(search) ||
      invoice.client_name?.toLowerCase().includes(search)
    )
  }

  if (filters.status) {
    filtered = filtered.filter(invoice => invoice.status === filters.status)
  }

  if (filters.client_id) {
    filtered = filtered.filter(invoice => invoice.client_id.toString() === filters.client_id)
  }

  return filtered.sort((a, b) =>
    new Date(b.invoice_date).getTime() - new Date(a.invoice_date).getTime()
  )
})

const applyFilters = () => {
  invoicesStore.fetchInvoices(filters)
}

const createFromTimesheet = () => {
  // Navigate to timesheet selection for invoice creation
  console.log('Create invoice from timesheet')
}

const viewInvoice = (invoice: Invoice) => {
  selectedInvoice.value = invoice
  showDetailModal.value = true
}

const editInvoice = (invoice: Invoice) => {
  invoicesStore.selectedInvoice = invoice
  invoicesStore.showInvoiceModal = true
}

const exportPDF = async (invoice: Invoice) => {
  if (invoice.id) {
    await invoicesStore.exportInvoicePDF(invoice.id)
  }
}

const sendByEmail = (invoice: Invoice) => {
  selectedInvoice.value = invoice
  showEmailModal.value = true
}

const markAsPaid = async (invoice: Invoice) => {
  if (invoice.id && confirm('Marquer cette facture comme payée ?')) {
    await invoicesStore.markAsPaid(invoice.id)
  }
}

const deleteInvoice = async (invoice: Invoice) => {
  if (invoice.id && confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
    await invoicesStore.deleteInvoice(invoice.id)
  }
}

const exportAll = () => {
  console.log('Export all invoices')
}

const handleSpontaneousInvoice = async (invoiceData: any) => {
  await invoicesStore.createSpontaneousInvoice(invoiceData)
  invoicesStore.showSpontaneousModal = false
}

const handleInvoiceUpdate = async (updates: any) => {
  if (selectedInvoice.value?.id) {
    await invoicesStore.updateInvoice(selectedInvoice.value.id, updates)
    showDetailModal.value = false
  }
}

const handleSendEmail = async (emailData: any) => {
  if (selectedInvoice.value?.id) {
    await invoicesStore.sendInvoiceByEmail(selectedInvoice.value.id, emailData)
    showEmailModal.value = false
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const formatDate = (dateString: string) => {
  return format(parseISO(dateString), 'dd MMM yyyy', { locale: fr })
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'status-badge status-draft',
    sent: 'status-badge status-sent',
    paid: 'status-badge status-paid',
    overdue: 'status-badge status-overdue',
    canceled: 'status-badge status-canceled'
  }
  return classes[status as keyof typeof classes] || 'status-badge'
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    overdue: 'En retard',
    canceled: 'Annulée'
  }
  return labels[status as keyof typeof labels] || status
}

const getTypeClass = (spontaneous: boolean) => {
  return spontaneous ? 'type-badge type-spontaneous' : 'type-badge type-timesheet'
}

const getDueDateClass = (invoice: Invoice) => {
  if (invoice.status === 'paid') return 'text-gray-500'

  const dueDate = new Date(invoice.due_date)
  const today = new Date()

  if (isAfter(today, dueDate)) {
    return 'text-red-600 font-semibold'
  } else if (dueDate.getTime() - today.getTime() < 7 * 24 * 60 * 60 * 1000) {
    return 'text-orange-600 font-medium'
  }

  return 'text-gray-900'
}

onMounted(async () => {
  await Promise.all([
    invoicesStore.fetchInvoices(),
    clientsStore.fetchClients()
  ])
})
</script>

<style scoped>
.invoices-page {
  @apply space-y-6 p-6;
}

.page-header {
  @apply bg-white rounded-lg shadow-sm p-6 space-y-6;
}

.header-content {
  @apply flex justify-between items-start;
}

.header-info {
  @apply space-y-1;
}

.page-title {
  @apply text-2xl font-bold text-gray-900;
}

.page-subtitle {
  @apply text-sm text-gray-500;
}

.header-actions {
  @apply flex space-x-3;
}

.stats-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.stat-card {
  @apply flex items-center p-4 bg-gray-50 rounded-lg;
}

.stat-icon {
  @apply p-3 rounded-lg mr-4;
}

.stat-icon.revenue {
  @apply bg-green-100 text-green-600;
}

.stat-icon.pending {
  @apply bg-blue-100 text-blue-600;
}

.stat-icon.overdue {
  @apply bg-red-100 text-red-600;
}

.stat-icon.total {
  @apply bg-purple-100 text-purple-600;
}

.stat-content {
  @apply space-y-1;
}

.stat-value {
  @apply text-2xl font-bold text-gray-900;
}

.stat-label {
  @apply text-sm text-gray-500;
}

.filters-card {
  @apply bg-white rounded-lg shadow-sm p-6;
}

.filters-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.filter-group {
  @apply space-y-2;
}

.filter-label {
  @apply block text-sm font-medium text-gray-700;
}

.search-input-wrapper {
  @apply relative;
}

.search-icon {
  @apply absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400;
}

.search-input {
  @apply w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500;
}

.filter-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500;
}

.invoices-table-card {
  @apply bg-white rounded-lg shadow-sm overflow-hidden;
}

.table-header {
  @apply flex justify-between items-center p-6 border-b border-gray-200;
}

.section-title {
  @apply text-lg font-semibold text-gray-900;
}

.table-actions {
  @apply flex space-x-3;
}

.table-container {
  @apply overflow-x-auto;
}

.invoices-table {
  @apply w-full;
}

.invoices-table th {
  @apply px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50;
}

.invoices-table td {
  @apply px-6 py-4 whitespace-nowrap text-sm;
}

.invoice-row {
  @apply hover:bg-gray-50 transition-colors;
}

.invoice-number {
  @apply font-medium text-gray-900;
}

.client-info {
  @apply space-y-1;
}

.client-name {
  @apply font-medium text-gray-900;
}

.client-email {
  @apply text-gray-500;
}

.status-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.status-draft {
  @apply bg-gray-100 text-gray-800;
}

.status-sent {
  @apply bg-blue-100 text-blue-800;
}

.status-paid {
  @apply bg-green-100 text-green-800;
}

.status-overdue {
  @apply bg-red-100 text-red-800;
}

.status-canceled {
  @apply bg-gray-100 text-gray-800;
}

.type-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.type-spontaneous {
  @apply bg-orange-100 text-orange-800;
}

.type-timesheet {
  @apply bg-purple-100 text-purple-800;
}

.action-buttons {
  @apply flex items-center space-x-2;
}

.action-btn {
  @apply p-2 rounded-lg transition-colors;
}

.view-btn {
  @apply text-blue-600 hover:bg-blue-50;
}

.edit-btn {
  @apply text-gray-600 hover:bg-gray-50;
}

.pdf-btn {
  @apply text-red-600 hover:bg-red-50;
}

.email-btn {
  @apply text-green-600 hover:bg-green-50;
}

.paid-btn {
  @apply text-emerald-600 hover:bg-emerald-50;
}

.delete-btn {
  @apply text-red-600 hover:bg-red-50;
}

.empty-state {
  @apply text-center py-12;
}

.empty-icon {
  @apply mx-auto mb-4;
}

.empty-title {
  @apply text-lg font-medium text-gray-900 mb-2;
}

.empty-description {
  @apply text-gray-500 mb-6;
}

.btn {
  @apply inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-primary {
  @apply text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500;
}

.btn-outline {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500;
}

.btn-sm {
  @apply px-3 py-1.5 text-xs;
}
</style>