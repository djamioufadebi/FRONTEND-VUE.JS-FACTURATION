<template>
  <div class="bg-slate-50 min-h-screen p-4 sm:p-6 lg:p-8">
    <div v-if="isLoading" class="text-center py-20">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-3 text-slate-500">Chargement de la dépense...</p>
    </div>

    <div v-else-if="!expense" class="text-center py-20">
      <h2 class="text-xl font-semibold text-slate-700">Dépense introuvable</h2>
      <p class="mt-2 text-slate-500">Impossible de trouver la dépense que vous recherchez.</p>
      <router-link to="/expenses" class="mt-4 btn btn-primary">Retour à la liste</router-link>
    </div>

    <div v-else class="max-w-5xl mx-auto">
      <header class="pb-4 mb-8">
        <nav class="text-sm mb-2">
          <router-link to="/expenses" class="text-blue-600 hover:underline">Dépenses</router-link>
          <span class="mx-2 text-slate-400">/</span>
          <span class="text-slate-500">Détails</span>
        </nav>
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-slate-800 flex items-center">
              {{ editableExpense.description || expense.description }}
              <span :class="getStatusClass(expense.status)" class="ml-3 text-xs font-medium px-2.5 py-1 rounded-full">
                {{ getStatusLabel(expense.status) }}
              </span>
            </h1>
            <p class="text-slate-500 text-sm mt-1">Créé le {{ formatDate(expense.created_at, 'long') }}</p>
          </div>
          <div class="flex items-center gap-2">
            <button @click="handleDelete" class="btn btn-danger">
              <TrashIcon class="h-4 w-4 mr-2" />
              Supprimer
            </button>
          </div>
        </div>
      </header>

      <main>
        <div class="border-b border-slate-200">
          <nav class="-mb-px flex space-x-6" aria-label="Tabs">
            <button
              @click="activeTab = 'details'"
              :class="[activeTab === 'details' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300']"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              Détails de la dépense
            </button>
            <button
              @click="activeTab = 'receipt'"
              :class="[activeTab === 'receipt' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300']"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              Facture / Reçu
            </button>
          </nav>
        </div>

        <div class="mt-8">
          <form @submit.prevent="handleSave">
            <div v-show="activeTab === 'details'">
              <ExpenseInfo 
                v-model:expenseData="editableExpense" 
                v-model:isEditing="isEditing"
              />
            </div>
            <div v-show="activeTab === 'receipt'">
              <ExpenseReceipt :expense="expense" />
            </div>
            
            <div v-if="isEditing" class="mt-8 flex justify-end gap-3 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <button type="button" @click="cancelEdit" class="btn btn-secondary">
                    Annuler
                </button>
                <button type="submit" class="btn btn-primary">
                    Sauvegarder les changements
                </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useExpenseStore } from "../../stores/expenses";
import { useToastStore } from "../../stores/toast";
import ExpenseInfo from "../../components/expenses/ExpenseInfo.vue";
import ExpenseReceipt from "../../components/expenses/ExpenseReceipt.vue";
import { TrashIcon } from "@heroicons/vue/24/outline";

const route = useRoute();
const router = useRouter();
const expenseStore = useExpenseStore();
const toastStore = useToastStore();

const isLoading = ref(true);
const activeTab = ref('details');
const expense = computed(() => expenseStore.currentExpense);
const expenseId = route.params.id as string;



const isEditing = ref(false);
const editableExpense = ref<any>({});

watch(expense, (newExpense) => {
  if (newExpense) {
    editableExpense.value = JSON.parse(JSON.stringify(newExpense));
  }
}, { immediate: true });

onMounted(async () => {
  await expenseStore.fetchExpense(parseInt(expenseId));
  console.log('expense chargé ', expense.value);
  isLoading.value = false;
});

const cancelEdit = () => {
  isEditing.value = false;
  if (expense.value) {
    editableExpense.value = JSON.parse(JSON.stringify(expense.value));
  }
};

const handleSave = async () => {
  if (!expense.value) return;
  toastStore.showToast("Sauvegarde...", "info");
  
  const result = await expenseStore.updateExpense(expense.value.id, editableExpense.value);

  if (result) {
    toastStore.showToast("Dépense mise à jour !", "success");
    await expenseStore.fetchExpense(parseInt(expenseId));
    isEditing.value = false;
  } else {
    toastStore.showToast(expenseStore.error || "Erreur de sauvegarde", "error");
  }
};

const handleDelete = async () => {
  if (!expense.value) return;

  if (window.confirm(`Êtes-vous sûr de vouloir supprimer la dépense "${expense.value.description}" ?`)) {
    const deleted = await expenseStore.deleteExpense(expense.value.id);
    if (deleted) {
      toastStore.showToast("Dépense supprimée avec succès", "success");
      router.push("/expenses");
    } else {
      toastStore.showToast(expenseStore.error || "Une erreur est survenue lors de la suppression.", "error");
    }
  }
};

const formatDate = (dateString: string, format: 'long' | 'short' = 'short'): string => {
  if (!dateString) return 'Date non spécifiée';
  const date = new Date(dateString);
  if (format === 'long') {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
  } else {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return date.toLocaleDateString('fr-CA', options);
  }
};

const getStatusLabel = (status: string) => {
  const labels: { [key: string]: string } = {
    draft: "Brouillon", pending: "En attente", approved: "Approuvé", paid: "Payé", rejected: "Rejeté"
  };
  return labels[status] || "Inconnu";
};

const getStatusClass = (status: string) => {
  const classes: { [key: string]: string } = {
    paid: 'bg-green-100 text-green-800',
    approved: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-800',
    pending: 'bg-yellow-100 text-yellow-800',
    draft: 'bg-gray-100 text-gray-800'
  };
  return classes[status] || 'bg-gray-100 text-gray-800';
};
</script>

<style scoped>
.btn { @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-primary { @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm; }
.btn-secondary { @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-blue-500; }
.btn-danger { @apply bg-red-100 text-red-700 hover:bg-red-200 focus:ring-red-500; }
</style>