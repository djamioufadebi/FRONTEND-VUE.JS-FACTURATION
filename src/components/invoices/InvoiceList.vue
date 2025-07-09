<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg sm:text-xl font-medium text-gray-900">
        Liste des factures ({{ filteredInvoices.length }})
      </h3>
    </div>
    <div class="card-body">
      <InvoiceFilters
        v-model:search-query="searchQuery"
        v-model:status-filter="statusFilter"
        v-model:period-filter="periodFilter"
        v-model:client-id="clientId"
        v-model:date-from="dateFrom"
        v-model:due-date="dueDate"
        v-model:user-id="userId"
      />
      <div v-if="loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      <div v-else-if="filteredInvoices.length === 0" class="card-body">
        <div class="text-center py-8">
          <DocumentTextIcon class="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
          <p class="mt-2 text-lg sm:text-xl text-gray-900">Aucune facture trouvée</p>
          <p class="text-gray-500">Ajustez vos filtres ou créez une facture</p>
          <router-link to="/invoices/create" class="mt-4 btn-primary">Ajouter</router-link>
        </div>
      </div>
      <div v-else class="overflow-x-auto">
        <div class="min-w-full divide-y divide-gray-200">
          <div class="hidden sm:block">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Facture
                  </th>
                  <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Montant
                  </th>
                  <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th scope="col" class="px-6 py-4 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="invoice in filteredInvoices" :key="invoice.id" class="hover:bg-gray-50">
                  <td class="px-6 py-6 whitespace-nowrap">
                    <router-link
                      :to="`/invoices/${invoice.id}/show`"
                      class="text-sm sm:text-base font-medium text-blue-600 hover:text-blue-800 hover:underline">
                      {{ invoice.invoice_number }}
                    </router-link>
                    <div class="text-sm sm:text-base text-gray-500">Échéance: {{ formatDate(invoice.due_date) }}</div>
                  </td>
                  <td class="px-6 py-6 whitespace-nowrap">
                    <div class="text-sm sm:text-base text-gray-900">{{ invoice.client?.name }}</div>
                  </td>
                  <td class="px-6 py-6 whitespace-nowrap text-sm sm:text-base text-gray-500">
                    {{ formatDate(invoice.issue_date) }}
                  </td>
                  <td class="px-6 py-6 whitespace-nowrap">
                    <div class="text-sm sm:text-base font-medium text-gray-900">{{ invoice.total_ttc || 0 }}</div>
                  </td>
                  <td class="px-6 py-6 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-medium"
                          :class="getStatusClass(invoice.status)">
                      {{ getStatusLabel(invoice.status) }}
                    </span>
                  </td>
                  <td class="px-6 py-6 whitespace-nowrap text-right">
                    <DropdownButton button-text="Actions" :items="[
                      { label: 'Voir', type: 'router-link', to: `/invoices/${invoice.id}/show` },
                      { label: 'Modifier', type: 'router-link', to: `/invoices/${invoice.id}/edit`, colorClass: 'text-yellow-600' },
                      { label: 'Générer PDF', action: () => downloadPDF(invoice.id), colorClass: 'text-green-600' },
                      { label: 'Supprimer', action: () => $emit('delete-invoice', invoice), colorClass: 'text-red-600' }
                    ]" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="sm:hidden">
            <div v-for="invoice in filteredInvoices" :key="invoice.id" class="border-b border-gray-200 py-6">
              <div class="px-4">
                <div class="flex justify-between items-center">
                  <div>
                    <p class="text-sm font-medium text-gray-900">
                      <router-link
                        :to="`/invoices/${invoice.id}`"
                        class="text-blue-600 hover:text-blue-800 hover:underline">
                        {{ invoice.invoice_number }}
                      </router-link>
                    </p>
                    <p class="text-xs text-gray-500">Échéance: {{ formatDate(invoice.due_date) }}</p>
                  </div>
                  <DropdownButton button-text="Actions" :items="[
                    { label: 'Voir', type: 'router-link', to: `/invoices/${invoice.id}` },
                    { label: 'Modifier', type: 'router-link', to: `/invoices/${invoice.id}/edit`, colorClass: 'text-yellow-600' },
                    { label: 'Télécharger PDF', action: () => downloadPDF(invoice.id), colorClass: 'text-green-600' },
                    { label: 'Supprimer', action: () => $emit('delete-invoice', invoice), colorClass: 'text-red-600' }
                  ]" />
                </div>
                <div class="mt-3 space-y-2">
                  <p class="text-sm text-gray-900">Client: {{ invoice.client?.name }}</p>
                  <p class="text-sm text-gray-500">Date: {{ formatDate(invoice.issue_date) }}</p>
                  <p class="text-sm font-medium text-gray-900">Montant: {{ invoice.total_ttc || 0 }}</p>
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="getStatusClass(invoice.status)">
                    {{ getStatusLabel(invoice.status) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template> -->

<!-- <script setup lang="ts">
import { ref, computed, defineProps, defineEmits} from 'vue'
import { DocumentTextIcon } from '@heroicons/vue/24/outline'
import DropdownButton from '../ui/DropdownButton.vue'
import InvoiceFilters from './InvoiceFilters.vue'
import type { Client } from '../../stores/clients'
import type { User } from '../../stores/users'
import type { Invoice } from '../../stores/invoices'
import { useInvoiceStore } from '../../stores/invoices'

const props = defineProps<{
  clients: Client[]
  users: User[]
  invoices: Invoice[]
  loading: boolean
}>()

const emit = defineEmits(['download-pdf', 'delete-invoice'])


const searchQuery = ref('')
const statusFilter = ref('')
const periodFilter = ref('')
const clientId = ref<number | null>(null)
const dateFrom = ref<string | null>(null)
const dueDate = ref<string | null>(null)
const userId = ref<number | null>(null)

const invoiceStore = useInvoiceStore()

const filteredInvoices = computed(() => {
  let result = [...props.invoices]
  if (searchQuery.value) {
    result = result.filter(invoice =>
      invoice.invoice_number.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      (invoice.client?.name?.toLowerCase().includes(searchQuery.value.toLowerCase()) ?? false)
    )
  }
  if (statusFilter.value) result = result.filter(invoice => invoice.status === statusFilter.value)
  if (periodFilter.value) {
    const now = new Date()
    switch (periodFilter.value) {
      case 'this_month':
        result = result.filter(invoice => {
          const issueDate = new Date(invoice.issue_date)
          return issueDate.getMonth() === now.getMonth() && issueDate.getFullYear() === now.getFullYear()
        })
        break
      case 'last_month':
        result = result.filter(invoice => {
          const issueDate = new Date(invoice.issue_date)
          const lastMonth = new Date(now.setMonth(now.getMonth() - 1))
          return issueDate.getMonth() === lastMonth.getMonth() && issueDate.getFullYear() === lastMonth.getFullYear()
        })
        break
      case 'this_year':
        result = result.filter(invoice => {
          const issueDate = new Date(invoice.issue_date)
          return issueDate.getFullYear() === now.getFullYear()
        })
        break
    }
  }
  if (clientId.value) result = result.filter(invoice => invoice.client_id === clientId.value)
  if (dateFrom.value) result = result.filter(invoice => new Date(invoice.issue_date) >= new Date(dateFrom.value!))
  if (dueDate.value) result = result.filter(invoice => new Date(invoice.due_date) <= new Date(dueDate.value!))
  if (userId.value) result = result.filter(invoice => invoice.user_id === userId.value)
  return result
})

const downloadPDF = async (id: number) => {
  const blob = await invoiceStore.downloadPDF(id)
  if (blob) {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${filteredInvoices.value.find(i => i.id === id)?.invoice_number || 'unknown'}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  } else if (invoiceStore.error) {
    alert(invoiceStore.error)
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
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
</script>
 -->

<template>
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg sm:text-xl font-medium text-gray-900">
          Liste des factures ({{ total }})
        </h3>
      </div>
      <div class="card-body">
        <InvoiceFilters
            v-model:search-query="searchQuery"
            v-model:status-filter="statusFilter"
            v-model:period-filter="periodFilter"
            v-model:client-id="clientId"
            v-model:date-from="dateFrom"
            v-model:due-date="dueDate"
            v-model:user-id="userId"
            v-model:per-page="perPage"
            :clients="clients"
            :users="users"
        />
        <div v-if="loading" class="card-body">
          <div class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <span class="ml-2 text-gray-600">Chargement...</span>
          </div>
        </div>
        <div v-else-if="invoices.length === 0" class="card-body">
          <div class="text-center py-8">
            <DocumentTextIcon class="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
            <p class="mt-2 text-lg sm:text-xl text-gray-900">Aucune facture trouvée</p>
            <p class="text-gray-500">Ajustez vos filtres ou créez une facture</p>
            <router-link to="/invoices/create" class="mt-4 btn-primary">Ajouter</router-link>
          </div>
        </div>
        <div v-else class="overflow-x-auto">
          <div class="min-w-full divide-y divide-gray-200">
            <div class="hidden sm:block">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Facture
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Client
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Montant
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th scope="col" class="px-6 py-4 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="invoice in invoices" :key="invoice.id" class="hover:bg-gray-50">
                    <td class="px-6 py-6 whitespace-nowrap">
                      <router-link
                        :to="`/invoices/${invoice.id}/show`"
                        class="text-sm sm:text-base font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {{ invoice.invoice_number }}
                      </router-link>
                      <div class="text-sm sm:text-base text-gray-500">Échéance: {{ formatDate(invoice.due_date) }}</div>
                    </td>
                    <td class="px-6 py-6 whitespace-nowrap">
                      <div class="text-sm sm:text-base text-gray-900">{{ invoice.client?.name }}</div>
                    </td>
                    <td class="px-6 py-6 whitespace-nowrap text-sm sm:text-base text-gray-500">
                      {{ formatDate(invoice.issue_date) }}
                    </td>
                    <td class="px-6 py-6 whitespace-nowrap">
                      <div class="text-sm sm:text-base font-medium text-gray-900">{{ invoice.total_ttc || 0 }}</div>
                    </td>
                    <td class="px-6 py-6 whitespace-nowrap">
                      <span
                        class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-medium"
                        :class="getStatusClass(invoice.status)"
                      >
                        {{ getStatusLabel(invoice.status) }}
                      </span>
                    </td>
                    <td class="px-6 py-6 whitespace-nowrap text-right">
                      <DropdownButton
                        button-text="Actions"
                        :items="[
                          { label: 'Voir', type: 'router-link', to: `/invoices/${invoice.id}/show` },
                          { label: 'Modifier', type: 'router-link', to: `/invoices/${invoice.id}/edit`, colorClass: 'text-yellow-600' },
                          { label: 'Générer PDF', action: () => $emit('download-pdf', invoice.id), colorClass: 'text-green-600' },
                          { label: 'Supprimer', action: () => $emit('delete-invoice', invoice), colorClass: 'text-red-600' }
                        ]"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="sm:hidden">
              <div v-for="invoice in invoices" :key="invoice.id" class="border-b border-gray-200 py-6">
                <div class="px-4">
                  <div class="flex justify-between items-center">
                    <div>
                      <p class="text-sm font-medium text-gray-900">
                        <router-link
                          :to="`/invoices/${invoice.id}/show`"
                          class="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {{ invoice.invoice_number }}
                        </router-link>
                      </p>
                      <p class="text-xs text-gray-500">Échéance: {{ formatDate(invoice.due_date) }}</p>
                    </div>
                    <DropdownButton
                      button-text="Actions"
                      :items="[
                        { label: 'Voir', type: 'router-link', to: `/invoices/${invoice.id}/show` },
                        { label: 'Modifier', type: 'router-link', to: `/invoices/${invoice.id}/edit`, colorClass: 'text-yellow-600' },
                        { label: 'Télécharger PDF', action: () => $emit('download-pdf', invoice.id), colorClass: 'text-green-600' },
                        { label: 'Supprimer', action: () => $emit('delete-invoice', invoice), colorClass: 'text-red-600' }
                      ]"
                    />
                  </div>
                  <div class="mt-3 space-y-2">
                    <p class="text-sm text-gray-900">Client: {{ invoice.client?.name }}</p>
                    <p class="text-sm text-gray-500">Date: {{ formatDate(invoice.issue_date) }}</p>
                    <p class="text-sm font-medium text-gray-900">Montant: {{ invoice.total_ttc || 0 }}</p>
                    <span
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getStatusClass(invoice.status)"
                    >
                      {{ getStatusLabel(invoice.status) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="invoices.length" class="mt-4 flex justify-between items-center">
            <select v-model="perPage" @change="$emit('update-per-page', perPage)" class="form-input w-24">
              <option v-for="option in [5, 10, 20, 50]" :key="option" :value="option">{{ option }}</option>
            </select>
            <div class="text-sm text-gray-700">
              Page {{ currentPage }} sur {{ lastPage }}
            </div>
            <div class="flex space-x-2">
              <button
                :disabled="currentPage === 1"
                @click="$emit('update-page', currentPage - 1)"
                class="btn-secondary px-3 py-1 rounded"
              >
                Précédent
              </button>
              <button
                :disabled="currentPage === lastPage"
                @click="$emit('update-page', currentPage + 1)"
                class="btn-primary px-3 py-1 rounded"
              >
                Suivant
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
</template>

  <script setup lang="ts">
  import { ref, computed, defineProps, defineEmits } from 'vue'
  import { DocumentTextIcon } from '@heroicons/vue/24/outline'
  import DropdownButton from '../ui/DropdownButton.vue'
  import InvoiceFilters from './InvoiceFilters.vue'
  import type { Client } from '../../stores/clients'
  import type { User } from '../../stores/users'
  import type { Invoice } from '../../stores/invoices'

  const props = defineProps<{
  invoices: Invoice[]
  loading: boolean
  clients: Client[]
  users: User[]
  searchQuery: string
  statusFilter: string
  periodFilter: string
  clientId: number | null
  dateFrom: string | null
  dueDate: string | null
  userId: number | null
  perPage: number
  currentPage: number
  lastPage: number
  total: number
}>()

const emit = defineEmits(['download-pdf', 'delete-invoice', 'update-page', 'update-per-page'])

const searchQuery = ref(props.searchQuery)
const statusFilter = ref(props.statusFilter)
const periodFilter = ref(props.periodFilter)
const clientId = ref(props.clientId)
const dateFrom = ref(props.dateFrom)
const dueDate = ref(props.dueDate)
const userId = ref(props.userId)
const perPage = ref(props.perPage)

const currentPage = computed(() => props.currentPage)
const lastPage = computed(() => props.lastPage)
const total = computed(() => props.total)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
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
  </script>