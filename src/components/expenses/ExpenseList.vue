<template>
  <div class="bg-white rounded-xl shadow-sm overflow-hidden">
    <div class="p-4 sm:p-6 border-b border-gray-200">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h3 class="text-xl font-semibold text-slate-800">
          Liste des dépenses ({{ expenseStore.pagination.total }})
        </h3>
        <div class="flex items-center gap-2">
          <router-link :to="{ name: 'CreateExpense' }" class="btn btn-primary">
            <i class="fa fa-plus me-2"></i>
            Ajouter
          </router-link>
          <ScannerView ref="scannerComponent" />
        </div>
      </div>
    </div>
    
    <div class="p-4 sm:p-6">
      <ExpenseFilters @update-filters="applyFiltersFromChild" />
    </div>

    <div v-if="expenseStore.loading" class="text-center py-16">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
      <p class="mt-3 text-sm text-gray-600">Chargement...</p>
    </div>
    
    <div v-else-if="!expenses || expenses.length === 0" class="text-center py-16 px-4">
      <DocumentTextIcon class="mx-auto h-12 w-12 text-gray-300" />
      <h3 class="mt-2 text-lg font-medium text-gray-900">Aucune dépense trouvée</h3>
      <p class="mt-1 text-sm text-gray-500">Commencez par ajouter votre première dépense.</p>
    </div>

    <div v-else>
      <div class="mb-8 p-4">
        <table class="min-w-full text-sm">
          <thead class="bg-slate-50">
            <tr>
              <th class="th">Dépense</th>
              <th class="th">Catégorie</th>
              <th class="th text-right hidden lg:table-cell">Montant</th>
              <th class="th text-center hidden md:table-cell">Facture</th>
              <th class="th text-right pr-6">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white">
            <tr v-for="expense in expenses" :key="expense.id" class="border-b border-gray-200 hover:bg-slate-50">
              <td class="td font-medium text-slate-800">
                <router-link :to="`/expenses/${expense.id}/show`" class="hover:underline">
                  {{ truncateDescription(expense.description) }}
                </router-link>
                <div class="font-normal text-slate-500 mt-0.5 block sm:hidden">
                  {{ expense.amount }} {{ expense.currency }}
                </div>
                <div v-if="expense.supplier" class="font-normal text-slate-500 mt-0.5">{{ expense.supplier }}</div>
              </td>
              <td class="td">
                <span class="badge">{{ expense.category }}</span>
              </td>
              <td class="td text-right hidden lg:table-cell">
                <span class="font-mono">{{ expense.amount }}</span>
                <span class="text-slate-400 ml-1">{{ expense.currency }}</span>
              </td>
              <td class="td text-center hidden md:table-cell">
                <button v-if="expense.picture_path" @click="handleViewReceipt(expense)" class="link-button">
                  <component :is="expense.picture_path.endsWith('.pdf') ? DocumentTextIcon : PhotoIcon" class="h-4 w-4 mr-1"/>
                  Voir
                </button>
                <span v-else class="text-xs text-gray-400">N/A</span>
              </td>
              <td class="td text-right relative">
                 <DropdownButton
                  button-text="Actions"
                  button-class="btn-actions"
                  menu-class="z-30 absolute right-4 mt-2 w-32"
                  :items="getActionItems(expense)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="p-4 sm:p-6 border-t border-gray-200">
        <Pagination
          :current-page="expenseStore.pagination.currentPage"
          :total-pages="expenseStore.pagination.lastPage"
          :total-items="expenseStore.pagination.total"
          :per-page="expenseStore.pagination.perPage"
          @page-changed="goToPage"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useExpenseStore } from "../../stores/expenses";
import { useExpenseView } from "../../composables/useExpenseView";
import DropdownButton from "../../components/ui/DropdownButton.vue";
import ExpenseFilters from "./ExpenseFilters.vue";
import ScannerView from "./ScannerView.vue";
import Pagination from "../../components/ui/Pagination.vue";
import { DocumentTextIcon, PhotoIcon } from "@heroicons/vue/24/outline";

const scannerComponent = ref<InstanceType<typeof ScannerView> | null>(null);
const expenseStore = useExpenseStore();
const { deleteExpense } = useExpenseView();

const expenses = computed(() => expenseStore.expenses);
let currentFilters = {};

onMounted(() => {
  expenseStore.fetchExpenses(1, currentFilters);
});

const emit = defineEmits(["view-receipt"]);

const openScanner = () => scannerComponent.value?.open();
const handleViewReceipt = (expense: any) => emit("view-receipt", expense);

const applyFiltersFromChild = (filters: Record<string, any>) => {
  currentFilters = filters;
  expenseStore.fetchExpenses(1, currentFilters);
};

const goToPage = (page: number) => {
  expenseStore.fetchExpenses(page, currentFilters);
};

const truncateDescription = (text: string, maxLength = 30) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};

const getActionItems = (expense: any) => [
  { label: 'Voir', type: 'router-link', to: `/expenses/${expense.id}/show` },
  { label: 'Modifier', type: 'router-link', to: `/expenses/${expense.id}/edit` },
  { label: 'Supprimer', action: () => deleteExpense(expense) },
];
</script>

<style scoped>
.th { @apply px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider; }
.td { @apply px-4 py-4 whitespace-nowrap text-slate-700; }
.badge { @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800; }
.link-button { @apply inline-flex items-center text-xs text-blue-600 hover:text-blue-800 hover:underline; }
.btn { @apply inline-flex items-center justify-center px-4 py-2 rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-primary { @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500; }
.btn-secondary { @apply bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 focus:ring-blue-500; }
.btn-actions { @apply text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200; }
</style>