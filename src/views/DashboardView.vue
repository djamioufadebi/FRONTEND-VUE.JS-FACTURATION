<template>
  <div class="space-y-6 py-5 mt-8">
    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
      <router-link to="/timesheets" class="card hover:shadow-md transition-shadow cursor-pointer">
        <div class="card-body">
          <div class="flex items-center">
            <div class="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <ClockIcon class="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p class="text-sm font-medium text-gray-600">Temps cette semaine</p>
              <p class="text-lg font-bold text-gray-900">{{ timesheetStore.totalHoursThisWeek }}h</p>
            </div>
          </div>
        </div>
      </router-link>
      
      <button @click="showQuickInvoiceModal = true" class="card hover:shadow-md transition-shadow cursor-pointer text-left">
        <div class="card-body">
          <div class="flex items-center">
            <div class="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <BoltIcon class="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p class="text-sm font-medium text-gray-600">Facture rapide</p>
              <p class="text-sm text-gray-500">Créer maintenant</p>
            </div>
          </div>
        </div>
      </button>
      
      <router-link to="/expenses/create" class="card hover:shadow-md transition-shadow cursor-pointer">
        <div class="card-body">
          <div class="flex items-center">
            <div class="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
              <PlusIcon class="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p class="text-sm font-medium text-gray-600">Nouvelle dépense</p>
              <p class="text-sm text-gray-500">Ajouter maintenant</p>
            </div>
          </div>
        </div>
      </router-link>
      
      <router-link to="/clients/create" class="card hover:shadow-md transition-shadow cursor-pointer">
        <div class="card-body">
          <div class="flex items-center">
            <div class="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <UserPlusIcon class="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p class="text-sm font-medium text-gray-600">Nouveau client</p>
              <p class="text-sm text-gray-500">Ajouter maintenant</p>
            </div>
          </div>
        </div>
      </router-link>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Total Clients</p>
              <p class="text-2xl font-bold text-gray-900">{{ clientStore.clientsCount }}</p>
            </div>
            <div class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <UsersIcon class="h-6 w-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Factures</p>
              <p class="text-2xl font-bold text-gray-900">{{ invoiceStore.invoicesCount }}</p>
            </div>
            <div class="h-12 w-12 bg-success-100 rounded-lg flex items-center justify-center">
              <DocumentTextIcon class="h-6 w-6 text-success-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Revenus</p>
              <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(invoiceStore.totalRevenue) }}</p>
            </div>
            <div class="h-12 w-12 bg-warning-100 rounded-lg flex items-center justify-center">
              <CurrencyDollarIcon class="h-6 w-6 text-warning-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Dépenses</p>
              <p class="text-2xl font-bold text-red-600">{{ formatCurrency(expenseStore.totalExpenses) }}</p>
            </div>
            <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <ArrowTrendingDownIcon class="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Timesheet Summary -->
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Résumé de la semaine</h3>
          <router-link to="/timesheets" class="text-sm text-primary-600 hover:text-primary-500">
            Voir tout
          </router-link>
        </div>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="text-center">
            <div class="text-3xl font-bold text-blue-600">{{ timesheetStore.totalHoursThisWeek }}h</div>
            <div class="text-sm text-gray-600">Heures travaillées</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600">{{ timesheetStore.totalBillableHoursThisWeek }}h</div>
            <div class="text-sm text-gray-600">Heures facturables</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold text-primary-600">{{ formatCurrency(timesheetStore.totalAmountThisWeek) }}</div>
            <div class="text-sm text-gray-600">À facturer</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Profit Summary -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Résumé financier</h3>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600">{{ formatCurrency(invoiceStore.totalRevenue) }}</div>
            <div class="text-sm text-gray-600">Revenus totaux</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold text-red-600">{{ formatCurrency(expenseStore.totalExpenses) }}</div>
            <div class="text-sm text-gray-600">Dépenses totales</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold" :class="profit >= 0 ? 'text-green-600' : 'text-red-600'">
              {{ formatCurrency(profit) }}
            </div>
            <div class="text-sm text-gray-600">Profit net</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Revenue vs Expenses Chart -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Revenus vs Dépenses</h3>
        </div>
        <div class="card-body">
          <canvas ref="revenueExpenseChart" width="400" height="200"></canvas>
        </div>
      </div>

      <!-- Expenses by Category -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Dépenses par catégorie</h3>
        </div>
        <div class="card-body">
          <canvas ref="expenseCategoryChart" width="400" height="200"></canvas>
        </div>
      </div>
    </div>
    
    <!-- Recent Activity -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Invoices -->
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Factures récentes</h3>
            <router-link to="/invoices" class="text-sm text-primary-600 hover:text-primary-500">
              Voir tout
            </router-link>
          </div>
        </div>
        <div class="card-body">
          <div v-if="recentInvoices.length === 0" class="text-center py-8">
            <DocumentTextIcon class="mx-auto h-12 w-12 text-gray-400" />
            <p class="mt-2 text-sm text-gray-500">Aucune facture récente</p>
            <router-link to="/invoices/create" class="mt-2 inline-flex items-center text-sm text-primary-600 hover:text-primary-500">
              Créer une facture
            </router-link>
          </div>
          
          <div v-else class="space-y-4">
            <div v-for="invoice in recentInvoices" :key="invoice.id" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div>
                <p class="font-medium text-gray-900">{{ invoice.invoice_number }}</p>
                <p class="text-sm text-gray-500">{{ invoice.client?.name }}</p>
              </div>
              <div class="text-right">
                <p class="font-medium text-gray-900">{{ formatCurrency(invoice.total) }}</p>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getStatusClass(invoice.status)">
                  {{ getStatusLabel(invoice.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Expenses -->
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Dépenses récentes</h3>
            <router-link to="/expenses" class="text-sm text-primary-600 hover:text-primary-500">
              Voir tout
            </router-link>
          </div>
        </div>
        <div class="card-body">
          <div v-if="recentExpenses.length === 0" class="text-center py-8">
            <CurrencyDollarIcon class="mx-auto h-12 w-12 text-gray-400" />
            <p class="mt-2 text-sm text-gray-500">Aucune dépense récente</p>
            <router-link to="/expenses/create" class="mt-2 inline-flex items-center text-sm text-primary-600 hover:text-primary-500">
              Ajouter une dépense
            </router-link>
          </div>
          
          <div v-else class="space-y-4">
            <div v-for="expense in recentExpenses" :key="expense.id" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div>
                <p class="font-medium text-gray-900">{{ expense.description }}</p>
                <p class="text-sm text-gray-500">{{ expense.supplier || 'Fournisseur non spécifié' }}</p>
              </div>
              <div class="text-right">
                <p class="font-medium text-gray-900">{{ formatCurrency(expense.amount) }}</p>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="expenseStore.getCategoryInfo(expense.category).color">
                  {{ expenseStore.getCategoryInfo(expense.category).name }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Invoice Modal -->
    <div v-if="showQuickInvoiceModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showQuickInvoiceModal = false"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Facture rapide
                </h3>
                
                <form @submit.prevent="createQuickInvoice" class="space-y-4">
                  <div>
                    <label class="form-label">Client *</label>
                    <select v-model="quickInvoiceForm.client_id" required class="form-input">
                      <option value="">Sélectionner un client</option>
                      <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
                        {{ client.name }}
                      </option>
                    </select>
                  </div>
                  
                  <div>
                    <label class="form-label">Montant *</label>
                    <div class="relative">
                      <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        v-model.number="quickInvoiceForm.amount"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        class="pl-8 form-input"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label class="form-label">Description *</label>
                    <textarea
                      v-model="quickInvoiceForm.description"
                      required
                      rows="3"
                      class="form-input"
                      placeholder="Description des services..."
                    ></textarea>
                  </div>
                  
                  <div>
                    <label class="form-label">Date d'échéance *</label>
                    <input
                      v-model="quickInvoiceForm.due_date"
                      type="date"
                      required
                      class="form-input"
                    />
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              @click="createQuickInvoice"
              :disabled="timesheetStore.loading"
              class="btn-primary mr-3"
            >
              <span v-if="timesheetStore.loading">Création...</span>
              <span v-else>Créer la facture</span>
            </button>
            <button
              type="button"
              @click="showQuickInvoiceModal = false"
              class="btn-secondary"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, nextTick, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useClientStore } from '../stores/clients'
import { useInvoiceStore } from '../stores/invoices'
import { useExpenseStore } from '../stores/expenses'
import { useTimesheetStore } from '../stores/timesheets'
import {
  UsersIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
  BoltIcon,
  PlusIcon,
  UserPlusIcon
} from '@heroicons/vue/24/outline'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const router = useRouter()
const clientStore = useClientStore()
const invoiceStore = useInvoiceStore()
const expenseStore = useExpenseStore()
const timesheetStore = useTimesheetStore()

const revenueExpenseChart = ref<HTMLCanvasElement>()
const expenseCategoryChart = ref<HTMLCanvasElement>()
const showQuickInvoiceModal = ref(false)

const quickInvoiceForm = reactive({
  client_id: '',
  amount: 0,
  description: '',
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
})

const recentInvoices = computed(() => 
  invoiceStore.invoices.slice(0, 5)
)

const recentExpenses = computed(() => 
  expenseStore.expenses.slice(0, 5)
)

const profit = computed(() => 
  invoiceStore.totalRevenue - expenseStore.totalExpenses
)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    sent: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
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

const createQuickInvoice = async () => {
  const invoice = await timesheetStore.createQuickInvoice(quickInvoiceForm)
  if (invoice) {
    showQuickInvoiceModal.value = false
    router.push(`/invoices/${invoice.id}`)
  }
}

const initializeCharts = async () => {
  await nextTick()
  
  // Revenue vs Expenses Chart
  if (revenueExpenseChart.value) {
    new Chart(revenueExpenseChart.value, {
      type: 'bar',
      data: {
        labels: ['Revenus', 'Dépenses', 'Profit'],
        datasets: [{
          data: [
            invoiceStore.totalRevenue,
            expenseStore.totalExpenses,
            profit.value
          ],
          backgroundColor: [
            'rgba(34, 197, 94, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            profit.value >= 0 ? 'rgba(59, 130, 246, 0.8)' : 'rgba(239, 68, 68, 0.8)'
          ],
          borderColor: [
            'rgba(34, 197, 94, 1)',
            'rgba(239, 68, 68, 1)',
            profit.value >= 0 ? 'rgba(59, 130, 246, 1)' : 'rgba(239, 68, 68, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return new Intl.NumberFormat('fr-CA', {
                  style: 'currency',
                  currency: 'CAD',
                  minimumFractionDigits: 0
                }).format(value as number)
              }
            }
          }
        }
      }
    })
  }

  // Expenses by Category Chart
  if (expenseCategoryChart.value && expenseStore.expensesByCategory.length > 0) {
    const categoryData = expenseStore.expensesByCategory
    
    new Chart(expenseCategoryChart.value, {
      type: 'doughnut',
      data: {
        labels: categoryData.map(item => item.categoryName),
        datasets: [{
          data: categoryData.map(item => item.total),
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(34, 197, 94, 0.8)',
            'rgba(251, 191, 36, 0.8)',
            'rgba(168, 85, 247, 0.8)',
            'rgba(99, 102, 241, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(249, 115, 22, 0.8)',
            'rgba(107, 114, 128, 0.8)'
          ],
          borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(34, 197, 94, 1)',
            'rgba(251, 191, 36, 1)',
            'rgba(168, 85, 247, 1)',
            'rgba(99, 102, 241, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(249, 115, 22, 1)',
            'rgba(107, 114, 128, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.parsed
                return context.label + ': ' + new Intl.NumberFormat('fr-CA', {
                  style: 'currency',
                  currency: 'CAD'
                }).format(value)
              }
            }
          }
        }
      }
    })
  }
}

onMounted(async () => {
  await Promise.all([
    clientStore.fetchClients(),
    invoiceStore.fetchInvoices(),
    expenseStore.fetchExpenses(),
    timesheetStore.fetchTimesheets()
  ])
  
  initializeCharts()
})
</script>