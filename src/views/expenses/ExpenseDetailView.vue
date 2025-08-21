<template>
  <div>
    <div
      v-if="expenseStore.loading"
      class="flex items-center justify-center py-8"
    >
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
      ></div>
      <span class="ml-2 text-gray-600">Chargement...</span>
    </div>
    <div v-if="expenseStore.error" class="text-center py-8">
      <p class="text-red-600">{{ expenseStore.error }}</p>
      <router-link :to="{ name: 'Expenses' }" class="mt-4 btn-primary"
        >Retour</router-link
      >
    </div>
    <div v-else-if="expense" class="space-y-6">
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-gray-200"
      >
        <div>
          <h1 class="text-2xl font-bold text-gray-900">
            {{ expense.description }}
          </h1>
          <p class="text-gray-600 text-sm mt-1">
            Détails de la dépense - Statut: {{ getStatusLabel(expense.status) }}
          </p>
        </div>
        <div class="flex flex-row items-center gap-2 mt-2 md:mt-0">
          <button
            @click="editMode = !editMode"
            :class="[
              'inline-flex items-center px-4 py-2 rounded-md font-medium transition',
              editMode
                ? 'bg-gray-100 text-primary-700 border border-primary-600 hover:bg-primary-50'
                : 'bg-primary-600 text-white hover:bg-primary-700',
              'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
            ]"
          >
            {{ editMode ? "Annuler" : "Modifier" }}
          </button>
          <button
            @click="deleteExpense"
            class="inline-flex items-center px-4 py-2 rounded-md font-medium bg-red-600 text-white hover:bg-red-700 transition focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Supprimer
          </button>
        </div>
      </div>
      <ExpenseInfo
        :expense="expense"
        :edit-mode="editMode"
        :edit-form="editForm"
        @update="handleUpdate"
      />
      <ExpenseReceipt :expense="expense" />
    </div>
    <div v-else class="text-center py-8">
      <p class="text-gray-500">Dépense introuvable</p>
      <router-link to="/expenses" class="mt-4 btn-primary">Retour</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useExpenseStore } from "../../stores/expenses";
import ExpenseInfo from "../../components/expenses/ExpenseInfo.vue";
import ExpenseReceipt from "../../components/expenses/ExpenseReceipt.vue";

const route = useRoute();
const router = useRouter();
const expenseStore = useExpenseStore();
const editMode = ref(false);
const editForm = reactive({
  description: "",
  amount: 0,
  invoice_date: "",
  category: "",
  supplier: "",
  notes: "",
});

const expense = computed(() => expenseStore.currentExpense);

const handleUpdate = async () => {
  if (!expense.value) return;
  const updated = await expenseStore.updateExpense(expense.value.id, editForm);
  if (updated) {
    editMode.value = false;
    await expenseStore.fetchExpense(expense.value.id);
  }
};

const deleteExpense = async () => {
  if (!expense.value) return;
  if (
    confirm(
      `Êtes-vous sûr de vouloir supprimer la dépense "${expense.value.description}" ?`
    )
  ) {
    const deleted = await expenseStore.deleteExpense(expense.value.id);
    if (deleted) {
      router.push("/expenses");
    }
  }
};

const getStatusLabel = (status: string) => {
  const labels = {
    draft: "Brouillon",
    pending: "En attente",
    approved: "Approuvé",
    paid: "Payé",
    rejected: "Rejeté",
  };
  return labels[status as keyof typeof labels] || "Inconnu";
};

onMounted(async () => {
  const expenseId = parseInt(route.params.id as string);
  const expenseData = await expenseStore.fetchExpense(expenseId);
  if (expenseData) {
    Object.assign(editForm, {
      description: expenseData.description,
      amount: parseFloat(expenseData.amount),
      invoice_date:
        expenseData.invoice_date || new Date().toISOString().split("T")[0],
      category: expenseData.category,
      supplier: expenseData.supplier || "",
      notes: expenseData.notes || "",
    });
  } else {
    console.warn("Aucune dépense trouvée pour l'ID:", expenseId);
  }
});
</script>
