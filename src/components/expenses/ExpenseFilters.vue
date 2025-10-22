<template>
  <div>
    <div class="relative">
      <div class="flex flex-col sm:flex-row gap-2 items-center justify-end">
        
        <div class="w-full sm:w-auto sm:max-w-xs relative">
          <input v-model="searchQuery" type="text" placeholder="Description, fournisseur..."
            class="form-input w-full pr-10" />
          <button v-if="searchQuery" @click="searchQuery = ''"
            class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
            aria-label="Vider la recherche">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button ref="filterButton" @click.stop="toggleFilterPanel" class="btn btn-secondary flex items-center gap-1.5"
            :class="{ 'bg-blue-600 text-white hover:bg-blue-700': isFilterPanelOpen || activeFilters.length > 0 }">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            Filtres
            <span v-if="activeFilters.length > 0"
              class="bg-white text-red-600 text-xs rounded-full h-4 w-4 flex items-center justify-center">
              {{ activeFilters.length }}
            </span>
          </button>
          <button @click="resetFilters" class="btn btn-secondary bg-gray-200 hover:bg-gray-300">Réinitialiser</button>
        </div>
      </div>

      <transition enter-active-class="transition ease-out duration-200" enter-from-class="transform opacity-0 scale-95"
        enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75"
        leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
        <div v-if="isFilterPanelOpen" ref="filterPanel"
          class="absolute top-full mt-2 right-0 z-50 bg-white p-4 rounded-xl shadow-lg border w-full max-w-lg">
          <div class="max-h-[60vh] overflow-y-auto pr-2">
            <div class="accordion divide-y divide-gray-200">

              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('date')">
                  <span>Date</span>
                  <svg class="h-5 w-5 transition-transform" :class="{ 'rotate-180': activeAccordion === 'date' }"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div v-show="activeAccordion === 'date'" class="accordion-content">
                  <div class="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <label class="form-label">Date de début</label>
                      <input v-model="startDate" type="date" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Date de fin</label>
                      <input v-model="endDate" type="date" class="form-input" />
                    </div>
                  </div>
                </div>
              </div>

              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('status')">
                  <span>Statut</span>
                  <svg class="h-5 w-5 transition-transform" :class="{ 'rotate-180': activeAccordion === 'status' }"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div v-show="activeAccordion === 'status'" class="accordion-content">
                  <div class="pt-2">
                    <label class="form-label">Statut</label>
                    <select v-model="statusFilter" class="form-input">
                      <option value="">Tous</option>
                      <option v-for="status in statuses" :key="status" :value="status">
                        {{ statusLabels[status] || status }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('amount')">
                  <span>Montant</span>
                  <svg class="h-5 w-5 transition-transform" :class="{ 'rotate-180': activeAccordion === 'amount' }"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div v-show="activeAccordion === 'amount'" class="accordion-content">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label class="form-label">Montant Min</label>
                      <input v-model.number="amountMin" type="number" placeholder="Min" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Montant Max</label>
                      <input v-model.number="amountMax" type="number" placeholder="Max" class="form-input" />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="form-label">Devise</label>
                      <select v-model="currencyFilter" class="form-input">
                        <option value="">Toutes</option>
                        <option v-for="currency in currencies" :key="currency" :value="currency">{{ currency }}</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('others')">
                  <span>Autres</span>
                  <svg class="h-5 w-5 transition-transform" :class="{ 'rotate-180': activeAccordion === 'others' }"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div v-show="activeAccordion === 'others'" class="accordion-content">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label class="form-label">Numéro de Facture</label>
                      <input v-model="invoiceNumberFilter" type="text" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Catégorie</label>
                      <select v-model="categoryFilter" class="form-input">
                        <option value="">Toutes les catégories</option>
                        <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">{{
                          category.name }}</option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label">Fournisseur</label>
                      <input v-model="supplierFilter" type="text" placeholder="Entrez un fournisseur"
                        class="form-input" />
                    </div>
                    <div v-if="isAdmin">
                      <label class="form-label">Utilisateur</label>
                      <input v-model.number="userIdFilter" type="number" placeholder="ID Utilisateur"
                        class="form-input" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
    <ActiveFiltersDisplay :filters="activeFilters" @remove-filter="handleRemoveFilter"
          @remove-all-filters="resetFilters" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import { useExpenseStore } from '../../stores/expenses';
import { useAuthStore } from '../../stores/auth';
import { debounce } from 'lodash';
import ActiveFiltersDisplay, { type ActiveFilter } from '../ui/ActiveFiltersDisplay.vue';


const emit = defineEmits(['update-filters']);
const expenseStore = useExpenseStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const invoiceNumberFilter = ref('');
const categoryFilter = ref('');
const statusFilter = ref('');
const supplierFilter = ref('');
const amountMin = ref<number | null>(null);
const amountMax = ref<number | null>(null);
const currencyFilter = ref('');
const startDate = ref('');
const endDate = ref('');
const userIdFilter = ref<number | null>(null);

type Status = 'draft' | 'pending' | 'approved' | 'paid' | 'rejected';
const statuses: Status[] = ['draft', 'pending', 'approved', 'paid', 'rejected'];
const statusLabels: Record<Status, string> = {
  draft: 'Brouillon', pending: 'En attente', approved: 'Approuvé', paid: 'Payé', rejected: 'Rejeté'
};
const currencies = ['USD', 'CAD', 'EUR', 'XOF'];

const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterButton = ref<HTMLElement | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

const isAdmin = computed(() => authStore.user?.roles?.includes('admin'));

const activeFilters = computed<ActiveFilter[]>(() => {
  const filters: ActiveFilter[] = [];
  if (searchQuery.value) filters.push({ key: 'search', label: 'Recherche', value: searchQuery.value });
  if (invoiceNumberFilter.value) filters.push({ key: 'invoice_number', label: 'N° Facture', value: invoiceNumberFilter.value });
  if (supplierFilter.value) filters.push({ key: 'supplier', label: 'Fournisseur', value: supplierFilter.value });
  if (statusFilter.value) filters.push({ key: 'status', label: 'Statut', value: statusLabels[statusFilter.value as Status] });
  if (currencyFilter.value) filters.push({ key: 'currency', label: 'Devise', value: currencyFilter.value });
  if (categoryFilter.value) {
    const categoryObj = expenseStore.categories.find(c => c.id.toString() === categoryFilter.value);
    filters.push({ key: 'category', label: 'Catégorie', value: categoryObj ? categoryObj.name : categoryFilter.value });
  }
  if (startDate.value && endDate.value) {
    filters.push({ key: 'date', label: 'Date', value: `Du ${startDate.value} au ${endDate.value}` });
  } else if (startDate.value) {
    filters.push({ key: 'date_from', label: 'Date', value: `Depuis ${startDate.value}` });
  } else if (endDate.value) {
    filters.push({ key: 'date_to', label: 'Date', value: `Jusqu'au ${endDate.value}` });
  }
  if (amountMin.value !== null && amountMax.value !== null) {
    filters.push({ key: 'amount', label: 'Montant', value: `${amountMin.value} - ${amountMax.value}` });
  } else if (amountMin.value !== null) {
    filters.push({ key: 'amount_min', label: 'Montant', value: `> ${amountMin.value}` });
  } else if (amountMax.value !== null) {
    filters.push({ key: 'amount_max', label: 'Montant', value: `< ${amountMax.value}` });
  }
  if (isAdmin.value && userIdFilter.value) filters.push({ key: 'user_id', label: 'Utilisateur ID', value: userIdFilter.value });
  return filters;
});

const handleRemoveFilter = (key: string) => {
  switch (key) {
    case 'search': searchQuery.value = ''; break;
    case 'invoice_number': invoiceNumberFilter.value = ''; break;
    case 'supplier': supplierFilter.value = ''; break;
    case 'status': statusFilter.value = ''; break;
    case 'currency': currencyFilter.value = ''; break;
    case 'category': categoryFilter.value = ''; break;
    case 'date':
    case 'date_from':
    case 'date_to':
      startDate.value = '';
      endDate.value = '';
      break;
    case 'amount':
    case 'amount_min':
    case 'amount_max':
      amountMin.value = null;
      amountMax.value = null;
      break;
    case 'user_id': userIdFilter.value = null; break;
  }
};

const applyFilters = () => {
  const filters: Record<string, any> = {
    search: searchQuery.value || undefined,
    invoice_number: invoiceNumberFilter.value || undefined,
    category: categoryFilter.value || undefined,
    status: statusFilter.value || undefined,
    supplier: supplierFilter.value || undefined,
    amount_min: amountMin.value || undefined,
    amount_max: amountMax.value || undefined,
    currency: currencyFilter.value || undefined,
    date_from: startDate.value || undefined,
    date_to: endDate.value || undefined,
    user_id: isAdmin.value && userIdFilter.value ? userIdFilter.value : undefined
  };
  emit('update-filters', filters);
};

const resetFilters = () => {
  searchQuery.value = '';
  invoiceNumberFilter.value = '';
  categoryFilter.value = '';
  statusFilter.value = '';
  supplierFilter.value = '';
  amountMin.value = null;
  amountMax.value = null;
  currencyFilter.value = '';
  startDate.value = '';
  endDate.value = '';
  userIdFilter.value = null;
  applyFilters();
};

const toggleFilterPanel = () => { isFilterPanelOpen.value = !isFilterPanelOpen.value; };
const setActiveAccordion = (key: string) => { activeAccordion.value = activeAccordion.value === key ? null : key; };

const closeOnClickOutside = (event: MouseEvent) => {
  if (
    isFilterPanelOpen.value &&
    filterButton.value && !filterButton.value.contains(event.target as Node) &&
    filterPanel.value && !filterPanel.value.contains(event.target as Node)
  ) {
    isFilterPanelOpen.value = false;
  }
};

onMounted(() => document.addEventListener('click', closeOnClickOutside));
onUnmounted(() => document.removeEventListener('click', closeOnClickOutside));

watch(
  [searchQuery, invoiceNumberFilter, categoryFilter, statusFilter, supplierFilter, amountMin, amountMax, currencyFilter, startDate, endDate, userIdFilter],
  debounce(() => {
    applyFilters();
  }, 500)
);
</script>

<style scoped>
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-label {
  @apply block text-xs font-medium text-gray-600 mb-1;
}

.btn {
  @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-secondary {
  @apply bg-gray-300 border border-gray-300 text-gray-700 hover:bg-gray-100 focus:ring-blue-500;
}

.accordion-item {
  @apply border-t border-slate-200 first:border-t-0;
}

.accordion-toggle {
  @apply flex items-center justify-between w-full py-3 font-medium text-slate-700 hover:bg-slate-50 px-2 rounded-md;
}

.accordion-content {
  @apply pt-2 px-2;
}
</style>