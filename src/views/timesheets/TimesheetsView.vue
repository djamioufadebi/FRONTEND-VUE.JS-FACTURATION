<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Feuilles de temps</h1>
        <p class="text-gray-600">Gérez vos heures de travail et générez des factures</p>
      </div>
      <div class="flex flex-col sm:flex-row gap-2">
        <button @click="showQuickInvoiceModal = true" class="btn-secondary">
          <BoltIcon class="h-5 w-5 mr-2" />
          Facture rapide
        </button>
        <button @click="createNewTimesheet" class="btn-primary">
          <PlusIcon class="h-5 w-5 mr-2" />
          Nouvelle semaine
        </button>
      </div>
    </div>

    <!-- Current Week Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Heures cette semaine</p>
              <p class="text-2xl font-bold text-gray-900">{{ timesheetStore.totalHoursThisWeek }}h</p>
            </div>
            <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ClockIcon class="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Heures facturables</p>
              <p class="text-2xl font-bold text-green-600">{{ timesheetStore.totalBillableHoursThisWeek }}h</p>
            </div>
            <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CurrencyDollarIcon class="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Montant à facturer</p>
              <p class="text-2xl font-bold text-primary-600">{{ formatCurrency(timesheetStore.totalAmountThisWeek) }}</p>
            </div>
            <div class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <DocumentTextIcon class="h-6 w-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Efficacité</p>
              <p class="text-2xl font-bold text-purple-600">{{ efficiencyRate }}%</p>
            </div>
            <div class="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <ChartBarIcon class="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Filters -->
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="form-label">Période</label>
            <select v-model="periodFilter" class="form-input">
              <option value="current">Semaine actuelle</option>
              <option value="last">Semaine dernière</option>
              <option value="month">Ce mois</option>
              <option value="custom">Personnalisée</option>
            </select>
          </div>
          
          <div v-if="periodFilter === 'custom'">
            <label class="form-label">Date de début</label>
            <input v-model="customStartDate" type="date" class="form-input" />
          </div>
          
          <div v-if="periodFilter === 'custom'">
            <label class="form-label">Date de fin</label>
            <input v-model="customEndDate" type="date" class="form-input" />
          </div>
          
          <div>
            <label class="form-label">Statut</label>
            <select v-model="statusFilter" class="form-input">
              <option value="">Tous</option>
              <option value="draft">Brouillon</option>
              <option value="submitted">Soumise</option>
              <option value="approved">Approuvée</option>
              <option value="invoiced">Facturée</option>
            </select>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Timesheets List -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Feuilles de temps ({{ filteredTimesheets.length }})
        </h3>
      </div>
      
      <div v-if="timesheetStore.loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      
      <div v-else-if="filteredTimesheets.length === 0" class="card-body">
        <div class="text-center py-8">
          <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900">Aucune feuille de temps</p>
          <p class="text-gray-500">Créez votre première feuille de temps</p>
          <button @click="createNewTimesheet" class="mt-4 btn-primary">
            Créer une feuille de temps
          </button>
        </div>
      </div>
      
      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Semaine
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Heures totales
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Heures facturables
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="timesheet in filteredTimesheets" :key="timesheet.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ timesheetStore.formatWeekRange(timesheet.week_start) }}
                </div>
                <div class="text-sm text-gray-500">{{ timesheet.entries.length }} entrées</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ timesheet.total_hours }}h
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ timesheet.total_billable_hours }}h
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {{ formatCurrency(timesheet.total_amount) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getStatusClass(timesheet.status)">
                  {{ getStatusLabel(timesheet.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex items-center justify-end space-x-2">
                  <router-link 
                    :to="`/timesheets/${timesheet.id}`"
                    class="text-primary-600 hover:text-primary-900 transition-colors"
                  >
                    Modifier
                  </router-link>
                  <button
                    v-if="timesheet.status === 'approved' && timesheet.total_billable_hours > 0"
                    @click="generateInvoice(timesheet)"
                    class="text-green-600 hover:text-green-900 transition-colors"
                  >
                    Facturer
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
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
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useTimesheetStore } from '../../stores/timesheets'
import { useClientStore } from '../../stores/clients'
import type { Timesheet } from '../../stores/timesheets'
import {
  PlusIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ChartBarIcon,
  BoltIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const timesheetStore = useTimesheetStore()
const clientStore = useClientStore()

const periodFilter = ref('current')
const statusFilter = ref('')
const customStartDate = ref('')
const customEndDate = ref('')
const showQuickInvoiceModal = ref(false)

const quickInvoiceForm = reactive({
  client_id: '',
  amount: 0,
  description: '',
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
})

const filteredTimesheets = computed(() => {
  let filtered = timesheetStore.timesheets
  
  if (statusFilter.value) {
    filtered = filtered.filter(t => t.status === statusFilter.value)
  }
  
  // Apply period filter
  const now = new Date()
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()))
  const startOfLastWeek = new Date(startOfWeek.getTime() - 7 * 24 * 60 * 60 * 1000)
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  
  switch (periodFilter.value) {
    case 'current':
      filtered = filtered.filter(t => t.week_start === startOfWeek.toISOString().split('T')[0])
      break
    case 'last':
      filtered = filtered.filter(t => t.week_start === startOfLastWeek.toISOString().split('T')[0])
      break
    case 'month':
      filtered = filtered.filter(t => new Date(t.week_start) >= startOfMonth)
      break
    case 'custom':
      if (customStartDate.value && customEndDate.value) {
        filtered = filtered.filter(t => 
          t.week_start >= customStartDate.value && t.week_start <= customEndDate.value
        )
      }
      break
  }
  
  return filtered.sort((a, b) => new Date(b.week_start).getTime() - new Date(a.week_start).getTime())
})

const efficiencyRate = computed(() => {
  const total = timesheetStore.totalHoursThisWeek
  const billable = timesheetStore.totalBillableHoursThisWeek
  return total > 0 ? Math.round((billable / total) * 100) : 0
})

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    invoiced: 'bg-purple-100 text-purple-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée'
  }
  return labels[status as keyof typeof labels] || status
}

const createNewTimesheet = async () => {
  const today = new Date()
  const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
  const weekStart = startOfWeek.toISOString().split('T')[0]
  
  const timesheet = await timesheetStore.createTimesheet(weekStart)
  if (timesheet) {
    router.push(`/timesheets/${timesheet.id}`)
  }
}

const generateInvoice = async (timesheet: Timesheet) => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.id)
    if (invoice) {
      router.push(`/invoices/${invoice.id}`)
    }
  }
}

const createQuickInvoice = async () => {
  const invoice = await timesheetStore.createQuickInvoice(quickInvoiceForm)
  if (invoice) {
    showQuickInvoiceModal.value = false
    router.push(`/invoices/${invoice.id}`)
  }
}

onMounted(async () => {
  await Promise.all([
    timesheetStore.fetchTimesheets(),
    clientStore.fetchClients()
  ])
})
</script>