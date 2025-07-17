<template>
  <div class="relative bg-white p-6 rounded-lg shadow flex flex-col gap-4 mt-4">
    <!-- Ligne avec champ de recherche et collapse des filtres -->
    <div class="flex flex-col sm:flex-row gap-4 items-start">
      <!-- Champ de recherche hors collapse -->
      <div class="relative flex-1 min-w-0 z-10">
        <label class="form-label">Rechercher (Description, Fournisseur)</label>
        <div class="relative">
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Description, fournisseur..."
            class="pl-10 form-input"
            @input="applyFilters"
          />
        </div>
      </div>

      <!-- Collapse des filtres flottant -->
      <div class="flex-1 min-w-0 z-20">
        <details class="group relative">
          <summary
            class="flex items-center justify-between border-b border-gray-300 pb-1 text-gray-700 transition-colors hover:border-gray-400 hover:text-gray-900 [&::-webkit-details-marker]:hidden"
          >
            <span class="text-sm font-medium">Filtres</span>
            <span class="transition-transform group-open:-rotate-180">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 20 20"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-5"
              >
                <path
                  fill-rule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clip-rule="evenodd"
                />
              </svg>
            </span>
          </summary>

          <div
            class="absolute top-full left-0 w-full divide-y divide-gray-300 rounded border border-gray-300 bg-white shadow-lg mt-2 p-4 z-30 transition-all duration-300 ease-in-out group-open:max-h-96 group-open:opacity-100 group-closed:max-h-0 group-closed:opacity-0 overflow-y-auto"
          >
            <!-- Sous-catégorie Date -->
            <details class="group relative">
              <summary
                class="flex items-center justify-between px-4 py-3 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
              >
                <span class="text-sm font-medium">Date</span>
                <span class="transition-transform group-open:-rotate-180">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 20"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="size-5"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </span>
              </summary>
              <div class="p-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-6">
                  <div>
                    <label class="form-label">Date de début</label>
                    <input v-model="startDate" type="date" class="form-input" @change="applyFilters" />
                  </div>
                  <div>
                    <label class="form-label">Date de fin</label>
                    <input v-model="endDate" type="date" class="form-input" @change="applyFilters" />
                  </div>
                </div>
              </div>
            </details>

            <!-- Sous-catégorie Statut -->
            <details class="group relative">
              <summary
                class="flex items-center justify-between px-4 py-3 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
              >
                <span class="text-sm font-medium">Statut</span>
                <span class="transition-transform group-open:-rotate-180">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 20"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="size-5"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </span>
              </summary>
              <div class="p-4">
                <div class="grid grid-cols-1 gap-6">
                  <div>
                    <label class="form-label">Statut</label>
                    <select v-model="statusFilter" class="form-input" @change="applyFilters">
                      <option value="">Tous</option>
                      <option v-for="status in statuses" :key="status" :value="status">
                        {{ statusLabels[status] || status }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </details>

            <!-- Sous-catégorie Montant -->
            <details class="group relative">
              <summary
                class="flex items-center justify-between px-4 py-3 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
              >
                <span class="text-sm font-medium">Montant</span>
                <span class="transition-transform group-open:-rotate-180">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 20"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="size-5"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </span>
              </summary>
              <div class="p-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <label class="form-label">Montant Min</label>
                    <input
                      v-model.number="amountMin"
                      type="number"
                      placeholder="Min"
                      class="form-input"
                      @change="applyFilters"
                    />
                  </div>
                  <div>
                    <label class="form-label">Montant Max</label>
                    <input
                      v-model.number="amountMax"
                      type="number"
                      placeholder="Max"
                      class="form-input"
                      @change="applyFilters"
                    />
                  </div>
                  <div>
                    <label class="form-label">Devise</label>
                    <select v-model="currencyFilter" class="form-input" @change="applyFilters">
                      <option value="">Toutes</option>
                      <option v-for="currency in currencies" :key="currency" :value="currency">
                        {{ currency }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </details>

            <!-- Sous-catégorie Autres -->
            <details class="group relative">
              <summary
                class="flex items-center justify-between px-4 py-3 text-gray-700 transition-colors hover:text-gray-900 [&::-webkit-details-marker]:hidden"
              >
                <span class="text-sm font-medium">Autres</span>
                <span class="transition-transform group-open:-rotate-180">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 20"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="size-5"
                  >
                    <path
                      fill-rule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </span>
              </summary>
              <div class="p-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label class="form-label">Catégorie</label>
                    <select v-model="categoryFilter" class="form-input" @change="applyFilters">
                      <option value="">Toutes les catégories</option>
                      <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
                        {{ category.name }}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label">Fournisseur</label>
                    <input
                      v-model="supplierFilter"
                      type="text"
                      placeholder="Entrez un fournisseur"
                      class="form-input"
                      @input="applyFilters"
                    />
                  </div>
                  <div v-if="isAdmin">
                    <label class="form-label">ID Utilisateur</label>
                    <input
                      v-model.number="userIdFilter"
                      type="number"
                      placeholder="ID Utilisateur"
                      class="form-input"
                      @change="applyFilters"
                    />
                  </div>
                </div>
              </div>
            </details>
          </div>
        </details>

        <!-- Bouton Réinitialiser en dehors du collapse -->
        <div class="mt-4">
          <button @click="resetFilters" class="btn-secondary">Réinitialiser</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useExpenseStore } from '../../stores/expenses';
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';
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

const currencies = ['USD', 'EUR', 'GBP', 'XOF', 'CAD'];

const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false;
  const roles = authStore.getUserRoles.values;
  console.log('Roles disponibles dans isAdmin:', roles);
  return Array.isArray(roles) && roles.includes('admin');
});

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
  expenseStore.fetchExpenses(filters);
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
  applyFilters();
};

watch(
  [searchQuery, categoryFilter, statusFilter, supplierFilter, amountMin, amountMax, currencyFilter, startDate, endDate, userIdFilter],
  debounce(() => {
    applyFilters();
  }, 300)
);
</script>