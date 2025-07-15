<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">
          {{ $t('filters.title') }}
        </h3>
        <div class="flex items-center space-x-2">
          <button
            @click="clearFilters"
            class="btn-secondary text-sm"
          >
            {{ $t('filters.clear') }}
          </button>
          <button
            @click="applyFilters"
            class="btn-primary text-sm"
            :disabled="loading"
          >
            {{ loading ? $t('common.loading') : $t('filters.apply') }}
          </button>
        </div>
      </div>
    </div>

    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <!-- Search Query -->
        <div v-if="showSearch">
          <label class="form-label">{{ $t('common.search') }}</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              v-model="filters.search_query"
              type="text"
              :placeholder="searchPlaceholder"
              class="pl-10 form-input"
            />
          </div>
        </div>

        <!-- Client Filter -->
        <div v-if="showClient">
          <label class="form-label">{{ $t('invoices.filters.client') }}</label>
          <select v-model="filters.client_id" class="form-input">
            <option value="">{{ $t('common.all') }}</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">
              {{ client.name }}
            </option>
          </select>
        </div>

        <!-- Status Filter -->
        <div v-if="showStatus">
          <label class="form-label">{{ $t('common.status') }}</label>
          <select v-model="filters.status_filter" class="form-input">
            <option value="">{{ $t('common.all') }}</option>
            <option v-for="status in statusOptions" :key="status.value" :value="status.value">
              {{ status.label }}
            </option>
          </select>
        </div>

        <!-- Period Filter -->
        <div v-if="showPeriod">
          <label class="form-label">{{ $t('invoices.filters.period') }}</label>
          <select v-model="filters.period_filter" class="form-input" @change="onPeriodChange">
            <option value="">{{ $t('common.all') }}</option>
            <option v-for="period in periodOptions" :key="period.value" :value="period.value">
              {{ period.label }}
            </option>
          </select>
        </div>

        <!-- Date From -->
        <div v-if="showDateRange">
          <label class="form-label">{{ $t('invoices.filters.date_from') }}</label>
          <input
            v-model="filters.date_from"
            type="date"
            class="form-input"
          />
        </div>

        <!-- Date To -->
        <div v-if="showDateRange">
          <label class="form-label">{{ $t('invoices.filters.date_to') }}</label>
          <input
            v-model="filters.date_to"
            type="date"
            class="form-input"
          />
        </div>

        <!-- Category Filter (for expenses) -->
        <div v-if="showCategory">
          <label class="form-label">{{ $t('expenses.category') }}</label>
          <select v-model="filters.category" class="form-input">
            <option value="">{{ $t('common.all') }}</option>
            <option v-for="category in categoryOptions" :key="category.value" :value="category.value">
              {{ category.label }}
            </option>
          </select>
        </div>

        <!-- Supplier Filter (for expenses) -->
        <div v-if="showSupplier">
          <label class="form-label">{{ $t('expenses.supplier') }}</label>
          <input
            v-model="filters.supplier"
            type="text"
            :placeholder="$t('expenses.filters.supplier')"
            class="form-input"
          />
        </div>

        <!-- Amount Range -->
        <div v-if="showAmountRange">
          <label class="form-label">{{ $t('invoices.filters.amount_min') }}</label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
            <input
              v-model.number="filters.amount_min"
              type="number"
              min="0"
              step="0.01"
              class="pl-8 form-input"
              placeholder="0.00"
            />
          </div>
        </div>

        <div v-if="showAmountRange">
          <label class="form-label">{{ $t('invoices.filters.amount_max') }}</label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
            <input
              v-model.number="filters.amount_max"
              type="number"
              min="0"
              step="0.01"
              class="pl-8 form-input"
              placeholder="0.00"
            />
          </div>
        </div>

        <!-- Currency Filter -->
        <div v-if="showCurrency">
          <label class="form-label">{{ $t('expenses.filters.currency') }}</label>
          <select v-model="filters.currency" class="form-input">
            <option value="">{{ $t('common.all') }}</option>
            <option value="CAD">CAD</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>

        <!-- User Filter (admin only) -->
        <div v-if="showUser && canFilterByUser">
          <label class="form-label">{{ $t('invoices.filters.user') }}</label>
          <select v-model="filters.user_id" class="form-input">
            <option value="">{{ $t('common.all') }}</option>
            <option v-for="user in users" :key="user.id" :value="user.id">
              {{ user.name }}
            </option>
          </select>
        </div>

        <!-- Per Page -->
        <div>
          <label class="form-label">{{ $t('pagination.per_page') }}</label>
          <select v-model="filters.per_page" class="form-input">
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </div>
      </div>

      <!-- Active Filters Display -->
      <div v-if="activeFiltersCount > 0" class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-600 dark:text-gray-400">
            {{ $t('filters.results', { count: totalResults }) }}
          </span>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="filter in activeFilters"
              :key="filter.key"
              class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300"
            >
              {{ filter.label }}: {{ filter.value }}
              <button
                @click="removeFilter(filter.key)"
                class="ml-1 hover:text-primary-600"
              >
                <XMarkIcon class="h-3 w-3" />
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../../stores/auth'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import {  XMarkIcon } from '@heroicons/vue/24/outline'

interface Props {
  type: 'invoices' | 'expenses'
  clients?: any[]
  users?: any[]
  loading?: boolean
  totalResults?: number
  showSearch?: boolean
  showClient?: boolean
  showStatus?: boolean
  showPeriod?: boolean
  showDateRange?: boolean
  showCategory?: boolean
  showSupplier?: boolean
  showAmountRange?: boolean
  showCurrency?: boolean
  showUser?: boolean
  searchPlaceholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  clients: () => [],
  users: () => [],
  loading: false,
  totalResults: 0,
  showSearch: true,
  showClient: true,
  showStatus: true,
  showPeriod: true,
  showDateRange: true,
  showCategory: false,
  showSupplier: false,
  showAmountRange: false,
  showCurrency: false,
  showUser: true,
  searchPlaceholder: ''
})

const emit = defineEmits(['filter', 'clear'])

const { t } = useI18n()
const authStore = useAuthStore()

const filters = ref({
  search_query: '',
  client_id: '',
  status_filter: '',
  period_filter: '',
  date_from: '',
  date_to: '',
  category: '',
  supplier: '',
  amount_min: null as number | null,
  amount_max: null as number | null,
  currency: '',
  user_id: '',
  per_page: 25
})

const canFilterByUser = computed(() => {
  return authStore.user?.role === 'admin'
})

const statusOptions = computed(() => {
  if (props.type === 'invoices') {
    return [
      { value: 'draft', label: t('invoices.status.draft') },
      { value: 'sent', label: t('invoices.status.sent') },
      { value: 'paid', label: t('invoices.status.paid') },
      { value: 'overdue', label: t('invoices.status.overdue') },
      { value: 'cancelled', label: t('invoices.status.cancelled') }
    ]
  } else {
    return [
      { value: 'pending', label: t('expenses.status.pending') },
      { value: 'approved', label: t('expenses.status.approved') },
      { value: 'rejected', label: t('expenses.status.rejected') },
      { value: 'reimbursed', label: t('expenses.status.reimbursed') }
    ]
  }
})

const periodOptions = computed(() => [
  { value: 'this_month', label: t('invoices.periods.this_month') },
  { value: 'last_month', label: t('invoices.periods.last_month') },
  { value: 'this_quarter', label: t('invoices.periods.this_quarter') },
  { value: 'last_quarter', label: t('invoices.periods.last_quarter') },
  { value: 'this_year', label: t('invoices.periods.this_year') },
  { value: 'last_year', label: t('invoices.periods.last_year') },
  { value: 'custom', label: t('invoices.periods.custom') }
])

const categoryOptions = computed(() => [
  { value: 'office', label: t('expenses.categories.office') },
  { value: 'transport', label: t('expenses.categories.transport') },
  { value: 'meals', label: t('expenses.categories.meals') },
  { value: 'equipment', label: t('expenses.categories.equipment') },
  { value: 'software', label: t('expenses.categories.software') },
  { value: 'marketing', label: t('expenses.categories.marketing') },
  { value: 'training', label: t('expenses.categories.training') },
  { value: 'other', label: t('expenses.categories.other') }
])

const activeFilters = computed(() => {
  const active = []

  if (filters.value.search_query) {
    active.push({
      key: 'search_query',
      label: t('common.search'),
      value: filters.value.search_query
    })
  }

  if (filters.value.client_id) {
    const client = props.clients.find(c => c.id == filters.value.client_id)
    active.push({
      key: 'client_id',
      label: t('invoices.filters.client'),
      value: client?.name || filters.value.client_id
    })
  }

  if (filters.value.status_filter) {
    const status = statusOptions.value.find(s => s.value === filters.value.status_filter)
    active.push({
      key: 'status_filter',
      label: t('common.status'),
      value: status?.label || filters.value.status_filter
    })
  }

  if (filters.value.category) {
    const category = categoryOptions.value.find(c => c.value === filters.value.category)
    active.push({
      key: 'category',
      label: t('expenses.category'),
      value: category?.label || filters.value.category
    })
  }

  if (filters.value.supplier) {
    active.push({
      key: 'supplier',
      label: t('expenses.supplier'),
      value: filters.value.supplier
    })
  }

  if (filters.value.date_from) {
    active.push({
      key: 'date_from',
      label: t('invoices.filters.date_from'),
      value: new Date(filters.value.date_from).toLocaleDateString()
    })
  }

  if (filters.value.date_to) {
    active.push({
      key: 'date_to',
      label: t('invoices.filters.date_to'),
      value: new Date(filters.value.date_to).toLocaleDateString()
    })
  }

  return active
})

const activeFiltersCount = computed(() => activeFilters.value.length)

const onPeriodChange = () => {
  if (filters.value.period_filter && filters.value.period_filter !== 'custom') {
    // Auto-set date ranges based on period
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    switch (filters.value.period_filter) {
      case 'this_month':
        filters.value.date_from = startOfMonth.toISOString().split('T')[0]
        filters.value.date_to = endOfMonth.toISOString().split('T')[0]
        break
      case 'last_month':
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        const endLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
        filters.value.date_from = lastMonth.toISOString().split('T')[0]
        filters.value.date_to = endLastMonth.toISOString().split('T')[0]
        break
      // Add more period logic as needed
    }
  }
}

const applyFilters = () => {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters.value).filter(([_, value]) =>
      value !== '' && value !== null && value !== undefined
    )
  )
  emit('filter', cleanFilters)
}

const clearFilters = () => {
  filters.value = {
    search_query: '',
    client_id: '',
    status_filter: '',
    period_filter: '',
    date_from: '',
    date_to: '',
    category: '',
    supplier: '',
    amount_min: null,
    amount_max: null,
    currency: '',
    user_id: '',
    per_page: 25
  }
  emit('clear')
}

const removeFilter = (key: string) => {
  (filters.value as any)[key] = key.includes('amount') ? null : ''
  applyFilters()
}

// Auto-apply filters on change (debounced)
let debounceTimer: NodeJS.Timeout
watch(filters, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    applyFilters()
  }, 500)
}, { deep: true })
</script>