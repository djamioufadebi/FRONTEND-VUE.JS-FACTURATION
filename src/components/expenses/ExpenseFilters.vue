ExpenseFilters.vue


<template>
  <div class="relative p-3 rounded-lg shadow flex flex-col gap-4 mt-4" @click="handleOutsideClick">
    <!-- Ligne avec champ de recherche et boutons -->
    <div class="flex flex-col sm:flex-row gap-2 items-start justify-end">
      <!-- Conteneur des boutons à droite (avec champ de recherche) -->
      <div class="flex items-start gap-2 z-20">
        <div class=" min-w-0 sm:w-1/2 sm:flex-shrink-0 z-50">
          <div class="">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Description, fournisseur..."
              class="pl-5 form-input"
              @input="applyFilters"
            />
          </div>
        </div>
        <!-- Bouton Filtres -->
        <button
          ref="filterButton"
          @click.stop="toggleFilterPanel"
          class="btn-secondary flex items-center gap-1 text-[14px] px-3 py-1"
          :class="{ 'bg-primary-600 text-white': isFilterPanelOpen }"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
          </svg>
          Filtres
        </button>

        <!-- Bouton Réinitialiser -->
        <div class="mt-2 sm:mt-0">
          <button @click="resetFilters" class="btn-secondary bg-gray-200 hover:bg-gray-300">Réinitialiser</button>
        </div>
      </div>
    </div>

    <!-- Panneau flottant des filtres -->
    <div
      v-if="isFilterPanelOpen"
      ref="filterPanel"
      class="absolute top-16 right-2 z-50 bg-white p-3 rounded-lg shadow-lg w-full max-w-md max-h-[60vh]"
      :class="{ 'opacity-0 scale-95': !isFilterPanelOpen, 'opacity-100 scale-100': isFilterPanelOpen }"
      @click.stop
      style="transition: opacity 0.4s ease-out, transform 0.4s ease-out;"
    >
      <div class="h-full overflow-y-auto">
        <div class="accordion divide-y divide-gray-200">
          <!-- Sous-catégorie Date -->
          <div class="accordion-item">
            <button
              class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
              :aria-expanded="activeAccordion === 'date'"
              @click.stop="setActiveAccordion('date')"
            >
              Date
              <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'date' }">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="size-5"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </span>
            </button>
            <div
              class="accordion-content w-full overflow-hidden transition-[height] duration-300"
              :class="{ 'hidden': activeAccordion !== 'date' }"
            >
              <div class="p-3">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="form-label text-[12px]">Date de début</label>
                    <input v-model="startDate" type="date" class="form-input text-[14px] py-2" @change="applyFilters" />
                  </div>
                  <div>
                    <label class="form-label text-[12px]">Date de fin</label>
                    <input v-model="endDate" type="date" class="form-input text-[14px] py-2" @change="applyFilters" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sous-catégorie Statut -->
          <div class="accordion-item">
            <button
              class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
              :aria-expanded="activeAccordion === 'status'"
              @click.stop="setActiveAccordion('status')"
            >
              Statut
              <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'status' }">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="size-5"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </span>
            </button>
            <div
              class="accordion-content w-full overflow-hidden transition-[height] duration-300"
              :class="{ 'hidden': activeAccordion !== 'status' }"
            >
              <div class="p-3">
                <div class="grid grid-cols-1 gap-3">
                  <div>
                    <label class="form-label text-[12px]">Statut</label>
                    <select v-model="statusFilter" class="form-input text-[14px] py-2" @change="applyFilters">
                      <option value="">Tous</option>
                      <option v-for="status in statuses" :key="status" :value="status">
                        {{ statusLabels[status] || status }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sous-catégorie Montant -->
          <div class="accordion-item">
            <button
              class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
              :aria-expanded="activeAccordion === 'amount'"
              @click.stop="setActiveAccordion('amount')"
            >
              Montant
              <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'amount' }">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="size-5"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </span>
            </button>
            <div
              class="accordion-content w-full overflow-hidden transition-[height] duration-300"
              :class="{ 'hidden': activeAccordion !== 'amount' }"
            >
              <div class="p-3">
                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label class="form-label text-[12px]">Montant Min</label>
                    <input
                      v-model.number="amountMin"
                      type="number"
                      placeholder="Min"
                      class="form-input text-[14px] py-2"
                      @change="applyFilters"
                    />
                  </div>
                  <div>
                    <label class="form-label text-[12px]">Montant Max</label>
                    <input
                      v-model.number="amountMax"
                      type="number"
                      placeholder="Max"
                      class="form-input text-[14px] py-2"
                      @change="applyFilters"
                    />
                  </div>
                  <div>
                    <label class="form-label text-[12px]">Devise</label>
                    <select v-model="currencyFilter" class="form-input text-[14px] py-2" @change="applyFilters">
                      <option value="">Toutes</option>
                      <option v-for="currency in currencies" :key="currency" :value="currency">
                        {{ currency }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sous-catégorie Autres -->
          <div class="accordion-item">
            <button
              class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
              :aria-expanded="activeAccordion === 'others'"
              @click.stop="setActiveAccordion('others')"
            >
              Autres
              <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'others' }">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="size-5"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </span>
            </button>
            <div
              class="accordion-content w-full overflow-hidden transition-[height] duration-300"
              :class="{ 'hidden': activeAccordion !== 'others' }"
            >
              <div class="p-3">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label class="form-label text-[12px]">Catégorie</label>
                    <select v-model="categoryFilter" class="form-input text-[14px] py-2" @change="applyFilters">
                      <option value="">Toutes les catégories</option>
                      <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
                        {{ category.name }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label text-[12px]">Fournisseur</label>
                    <input
                      v-model="supplierFilter"
                      type="text"
                      placeholder="Entrez un fournisseur"
                      class="form-input text-[14px] py-2"
                      @input="applyFilters"
                    />
                  </div>
                  <div v-if="isAdmin">
                    <label class="form-label text-[12px]">ID Utilisateur</label>
                    <input
                      v-model.number="userIdFilter"
                      type="number"
                      placeholder="ID Utilisateur"
                      class="form-input text-[14px] py-2"
                      @change="applyFilters"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useExpenseStore } from '../../stores/expenses';
import { useAuthStore } from '../../stores/auth';
import { debounce } from 'lodash';

const expenseStore = useExpenseStore();
const authStore = useAuthStore();

const searchQuery = ref('');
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
  draft: 'Brouillon',
  pending: 'En attente',
  approved: 'Approuvé',
  paid: 'Payé',
  rejected: 'Rejeté'
};

const currencies = ['USD', 'CAD'];

const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false;
  const roles = authStore.getUserRoles.values;
  console.log('Roles disponibles dans isAdmin:', roles);
  return Array.isArray(roles) && roles.includes('admin');
});

const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterButton = ref<HTMLElement | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

const applyFilters = () => {
  const filters: Record<string, any> = {
    search: searchQuery.value || undefined,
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
  Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);
  expenseStore.fetchExpenses(1, filters);
};

const resetFilters = () => {
  searchQuery.value = '';
  categoryFilter.value = '';
  statusFilter.value = '';
  supplierFilter.value = '';
  amountMin.value = null;
  amountMax.value = null;
  currencyFilter.value = '';
  startDate.value = '';
  endDate.value = '';
  userIdFilter.value = null;
  if (isFilterPanelOpen.value) {
    toggleFilterPanel();
  }
  applyFilters();
};

const toggleFilterPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value;
  if (!isFilterPanelOpen.value) {
    activeAccordion.value = null;
  }
};

const setActiveAccordion = (key: string) => {
  activeAccordion.value = activeAccordion.value === key ? null : key;
};

const handleOutsideClick = (event: MouseEvent) => {
  if (isFilterPanelOpen.value && filterPanel.value) {
    const panel = filterPanel.value;
    const isFilterButtonClick = filterButton.value?.contains(event.target as Node);
    if (!panel.contains(event.target as Node) && !isFilterButtonClick) {
      toggleFilterPanel();
    }
  }
};

watch(
  [searchQuery, categoryFilter, statusFilter, supplierFilter, amountMin, amountMax, currencyFilter, startDate, endDate, userIdFilter],
  debounce(() => {
    applyFilters();
  }, 300)
);
</script>

<style scoped>
.accordion {
  @apply divide-y divide-gray-200;
}
.accordion-item {
  @apply py-2;
}
.accordion-toggle {
  @apply w-full text-[14px] font-medium text-gray-700 hover:text-gray-900;
}
.accordion-content {
  @apply w-full;
}
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded text-[14px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
.form-label {
  @apply block text-[12px] font-medium text-gray-500 mb-1;
}
.btn-secondary {
  @apply bg-gray-200 text-gray-700 hover:bg-gray-300 rounded px-3 py-2 transition-colors;
}
</style>