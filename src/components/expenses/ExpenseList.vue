<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between gap-4">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des dépenses ({{ filteredExpenses.length }})
        </h3>
        <div class="flex flex-col sm:flex-row gap-2">
          <router-link
            :to="{ name: 'CreateExpense' }"
            class="inline-flex items-center justify-center px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm hover:bg-gray-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            <i class="fa fa-plus me-1"></i>
            Ajouter
          </router-link>
          <ScannerView v-model:show-camera-modal="showCameraModal" />
        </div>
      </div>
    </div>
    <!-- Section des filtres toujours visible -->
    <div class="mb-4">
      <ExpenseFilters @update-filters="applyFiltersFromChild" />
    </div>
    <!-- Gestion du chargement -->
    <div v-if="expenseStore.loading" class="card-body">
      <div class="flex items-center justify-center py-8">
        <div
          class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"
        ></div>
        <span class="ml-2 text-sm text-gray-600">Chargement...</span>
      </div>
    </div>
    <!-- Message quand aucun résultat -->
    <div v-else-if="filteredExpenses.length === 0" class="card-body">
      <div class="text-center py-8">
        <DocumentTextIcon class="mx-auto h-10 w-10 text-gray-400" />
        <p class="mt-2 text-base text-gray-900">Aucune dépense trouvée</p>
        <p class="text-sm text-gray-500">
          Commencez par ajouter votre première dépense
        </p>
        <div class="mt-4 flex items-center justify-center space-x-2">
          <router-link
            :to="{ name: 'CreateExpense' }"
            class="inline-flex items-center justify-center px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm hover:bg-gray-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Ajouter
          </router-link>
          <button
            @click="$emit('update:show-camera-modal', true)"
            class="inline-flex items-center justify-center px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm hover:bg-gray-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Scanner une facture
          </button>
        </div>
      </div>
    </div>
    <!-- Tableau des résultats -->
    <div v-else class="card-body mb-6">
      <div class="mb-10">
        <table class="min-w-full divide-y divide-gray-200 w-full">
          <thead class="bg-gray-50 hidden sm:table-header-group">
            <tr>
              <th
                class="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Dépense
              </th>
              <th
                class="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Catégorie
              </th>
              <!-- <th
                class="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell"
              >
                Date
              </th> -->
              <th
                class="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell"
              >
                Montant
              </th>
              <th
                class="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell"
              >
                Facture
              </th>
              <th
                class="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="expense in filteredExpenses"
              :key="expense.id"
              class="hover:bg-gray-50 transition-colors duration-200"
            >
              <td class="px-2 py-2 text-sm text-gray-900 sm:table-cell">
                <div class="space-y-1">
                  <router-link
                    :to="`/expenses/${expense.id}/show`"
                    class="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline truncate max-w-xs"
                  >
                    {{ truncateDescription(expense.description) }}
                  </router-link>
                  <div
                    v-if="expense.supplier"
                    class="text-xs text-gray-500 truncate max-w-xs"
                  >
                    {{ expense.supplier }}
                  </div>
                </div>
              </td>
              <td class="px-2 py-2 text-sm text-gray-900 sm:table-cell">
                <span
                  class="inline-flex items-center px-1 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
                >
                  {{ expense.category }}
                </span>
              </td>
              <!-- <td class="px-2 py-2 text-sm text-gray-500 hidden md:table-cell">
                {{ expense.invoice_date }}
              </td> -->
              <td class="px-2 py-2 text-sm text-gray-900 hidden lg:table-cell">
                {{ expense.amount }} {{ expense.currency }}
              </td>
              <td class="px-2 py-2 text-sm hidden lg:table-cell">
                <div
                  v-if="expense.picture_path"
                  class="flex items-center space-x-1"
                >
                  <component
                    :is="
                      expense.picture_path.endsWith('.pdf')
                        ? 'DocumentTextIcon'
                        : 'PhotoIcon'
                    "
                    class="h-3 w-3"
                    :class="
                      expense.picture_path.endsWith('.pdf')
                        ? 'text-blue-500'
                        : 'text-green-500'
                    "
                  />
                  <button
                    @click="handleViewReceipt(expense)"
                    class="text-xs text-primary-600 hover:text-primary-800"
                  >
                    Voir
                  </button>
                </div>
                <span v-else class="text-xs text-gray-400">Aucun</span>
              </td>
              <td class="px-2 py-1 text-right relative">
                <DropdownButton
                  button-text="Actions"
                  button-class="text-xs px-1 py-1 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
                  menu-class="z-50 absolute right-0 mt-0 w-30 bg-white border border-gray-200 rounded-md shadow-lg"
                  :items="[
                    {
                      label: 'Voir',
                      type: 'router-link',
                      to: `/expenses/${expense.id}/show`,
                      colorClass: 'text-primary-600',
                    },
                    {
                      label: 'Modifier',
                      type: 'router-link',
                      to: `/expenses/${expense.id}/edit`,
                      colorClass: 'text-yellow-600',
                    },
                    {
                      label: 'Supprimer',
                      action: () => deleteExpense(expense),
                      colorClass: 'text-red-600',
                    },
                  ]"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useExpenseStore } from "../../stores/expenses";
import { useExpenseView } from "../../composables/useExpenseView";
import DropdownButton from "../../components/ui/DropdownButton.vue";
import ExpenseFilters from "./ExpenseFilters.vue";
import { getImageRealUrl } from "../../services/api";
import ScannerView from "./ScannerView.vue";
import { DocumentTextIcon } from "@heroicons/vue/24/outline";

const showCameraModal = ref(false);
const expenseStore = useExpenseStore();
const { deleteExpense } = useExpenseView();
const filteredExpenses = computed(() => expenseStore.expenses);

defineProps<{
  showCameraModal: boolean;
  showReceiptModal: boolean;
  selectedReceipt: { url: string; description: string; type?: string } | null;
}>();

const emit = defineEmits([
  "update:show-camera-modal",
  "update:show-receipt-modal",
  "update:selected-receipt",
]);

const handleViewReceipt = (expense: any) => {
  const imageUrl = getImageRealUrl(expense.picture_path);
  if (!imageUrl) {
    console.error("URL invalide pour le reçu:", expense.picture_path);
    return;
  }
  emit("update:selected-receipt", {
    url: imageUrl,
    description: expense.description || "Reçu",
    type: expense.picture_path.endsWith(".pdf")
      ? "application/pdf"
      : "image/jpeg",
  });
  emit("update:show-receipt-modal", true);
};

const applyFiltersFromChild = (filters: Record<string, any>) => {
  const updatedFilters = { ...filters };
  Object.keys(updatedFilters).forEach(
    (key) => updatedFilters[key] === undefined && delete updatedFilters[key]
  );
  expenseStore.fetchExpenses(updatedFilters);
};

const truncateDescription = (text: string, maxLength = 30) => {
  if (text.length > maxLength) {
    return text.substring(0, maxLength) + "...";
  }
  return text;
};
</script>
