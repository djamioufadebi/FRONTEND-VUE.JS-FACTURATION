<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200">
    <div class="p-4 sm:p-6">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h3 class="text-lg font-semibold text-slate-800">
          Liste des dépenses ({{ expenseStore.pagination.total }})
        </h3>
        <div class="flex items-center gap-2">
          <router-link :to="{ name: 'CreateExpense' }" class="btn btn-primary">
             <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            Ajouter
          </router-link>
          <ScannerView ref="scannerComponent" />
        </div>
      </div>
    </div>
    
    <div class="px-4 sm:px-6 pb-4">
      <ExpenseFilters @update-filters="applyFiltersFromChild" />
    </div>

    <div v-if="expenseStore.loading" class="text-center py-16">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-3 text-sm text-slate-500">Chargement...</p>
    </div>
    
    <div v-else-if="!expenses || expenses.length === 0" class="text-center py-16 px-4">
      <DocumentTextIcon class="mx-auto h-12 w-12 text-slate-300" />
      <h3 class="mt-2 text-lg font-medium text-slate-800">Aucune dépense trouvée</h3>
      <p class="mt-1 text-sm text-slate-500">Commencez par ajouter votre première dépense.</p>
    </div>

    <div v-else>
      <div class="mb-5">
        <table class="min-w-full">
          <thead class="bg-slate-50 border-b border-slate-200">
            <tr>
              <th class="th">Dépense</th>
              <th class="th">Numéro</th>
              <th class="th">Date</th>
              <th class="th">Catégorie</th>
              <th class="th text-right hidden md:table-cell">Montant</th>
              <th class="th text-center hidden md:table-cell">Facture</th>
              <th class="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-slate-200">
            <tr v-for="expense in expenses" :key="expense.id" class="hover:bg-slate-50/50">
              <td class="td">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-slate-100 rounded-full font-semibold text-slate-600 text-xs">
                    {{ getInitials(expense.supplier || expense.description) }}
                  </div>
                  <div class="ml-4">
                    <router-link :to="`/expenses/${expense.id}/show`" class="font-semibold text-slate-800 hover:text-blue-600 leading-tight">
                      {{ truncateDescription(expense.description, 25) }}
                    </router-link>
                    
                    <div class="text-slate-500 mt-0.5 block md:hidden">
                       {{ formatCurrency(expense.amount, expense.currency) }}
                    </div>
                    
                    <div v-if="expense.supplier" class="text-slate-500 text-xs">{{ expense.supplier }}</div>
                  </div>
                </div>
              </td>
              <td class="td">
                <span class="text-xs">
                  {{ expense.invoice_number }}
                </span>
              </td>
              <td class="td">
                <span class="text-xs">
                  {{ formatInvoiceDate(expense.invoice_date) }}
                </span>
              </td>
              <td class="td">
                <span class="badge">{{ expense.category }}</span>
              </td>
              <td class="td text-right hidden md:table-cell">
                <span class="font-mono text-slate-800 text-base">{{ formatCurrency(expense.amount, expense.currency) }}</span>
              </td>
              <td class="td text-center hidden md:table-cell">
                <button v-if="expense.picture_path" @click="handleViewReceipt(expense)" class="link-button">
                  <component :is="expense.picture_path.endsWith('.pdf') ? DocumentTextIcon : PhotoIcon" class="h-4 w-4 mr-1 text-slate-400"/>
                  Voir
                </button>
                <span v-else class="text-xs text-slate-400">N/A</span>
              </td>
              <td class="td text-right">
                 <DropdownButton
                  button-text="Actions"
                  button-class="btn-actions"
                  menu-class="z-10 absolute right-0 mt-2 w-32"
                  :items="getActionItems(expense)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="p-4 sm:p-6 border-t border-slate-200">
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
// Le script n'a besoin d'aucune modification.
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
  console.log('invoice_date recupérée', expenses)
});

// Assurez-vous que cette fonction gère bien le cas où la date est null
const formatInvoiceDate = (dateString: string | null) => {
  if (!dateString) {
    return 'N/A'; // Retourne 'N/A' si la date est nulle
  }
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
  return new Intl.DateTimeFormat('fr-CA', options).format(date);
};


const emit = defineEmits(["view-receipt"]);

//const openScanner = () => scannerComponent.value?.open();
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
  // { label: 'Modifier', type: 'router-link', to: `/expenses/${expense.id}/edit` },
  { label: 'Supprimer', action: () => deleteExpense(expense) },
];

const formatCurrency = (value: number, currency: string) => {
  if (typeof value !== 'number') return '';
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: currency || 'CAD' }).format(value);
};

const getInitials = (name: string) => {
  if (!name) return '?';
  const words = name.split(' ');
  if (words.length > 1 && words[0] && words[1]) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};
</script>

<style scoped>
.th { @apply px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider; }
.td { @apply px-6 py-2.5 whitespace-nowrap; }
.badge { @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800; }
.link-button { @apply inline-flex items-center text-xs text-slate-500 hover:text-blue-600 font-semibold; }
.btn { @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-primary { @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm; }
.btn-actions { @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-blue-500 px-3 py-1.5 text-xs; }
</style>