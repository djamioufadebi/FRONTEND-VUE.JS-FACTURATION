<template>
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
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
            <label class="form-label">Statut</label>
            <select v-model="statusFilter" class="form-input" @change="applyFilters">
              <option value="">Tous</option>
              <option v-for="status in statuses" :key="status" :value="status">
                {{ statusLabels[status] || status }}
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

          <!-- Date de début -->
          <div>
            <label class="form-label">Date de début</label>
            <input v-model="startDate" type="date" class="form-input" @change="applyFilters" />
          </div>

          <!-- Date de fin -->
          <div>
            <label class="form-label">Date de fin</label>
            <input v-model="endDate" type="date" class="form-input" @change="applyFilters" />
          </div>

          <div>
            <button @click="resetFilters" class="btn-secondary mt-4">Réinitialiser</button>
          </div>

          <!-- User ID (pour admins uniquement) -->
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
    </div>
  </template>

  <script setup lang="ts">
  import { ref, watch, computed } from 'vue';
  import { useExpenseStore } from '../../stores/expenses';
  import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';
  import { useAuthStore } from '../../stores/auth';
  import { debounce } from 'lodash'; // Ajout de l'import pour lodash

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

  const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false
  const roles = authStore.getUserRoles.values
    console.log('Roles disponibles dans isAdmin:', roles)
  return Array.isArray(roles) && roles.includes('admin')
    })


  const currencies = ['USD', 'EUR', 'GBP'];
  // Dans ExpenseFilters.vue
  //const isAdmin = computed(() => authStore.user?.roles?.includes('admin') ?? false);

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
    // Supprimer les clés undefined pour éviter de surcharger l'API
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
    applyFilters(); // Appliquer les filtres après réinitialisation
  };


  watch(
  [searchQuery, categoryFilter, statusFilter, supplierFilter, amountMin, amountMax, currencyFilter, startDate, endDate, userIdFilter],
  debounce(() => {
    applyFilters();
  }, 300)
);
  </script>