<template>
  <div class="bg-slate-50 min-h-screen p-4 sm:p-6 lg:p-8">
    <div class="max-w-8xl mx-auto">
      <div class="mb-6">
        <h1 class="text-3xl font-bold text-slate-800">Nouvelle Dépense</h1>
        <p class="mt-1 text-slate-500">Créez une dépense manuellement ou via une facture scannée.</p>
      </div>

      <form @submit.prevent="handleSubmit" class="bg-white rounded-xl shadow-sm border border-gray-200">
        <div class="p-6 sm:p-8 space-y-8">

          <ModeSelector v-model:mode="mode" />

          <ExpenseFormSection :errors="errors" />

        </div>

        <div class="px-6 sm:px-8 py-4 bg-gray-50 border-t border-gray-200 rounded-b-xl">
          <ErrorMessage :error="generalError" class="mb-4" />
          <FormActions :is-processing="isProcessing" />
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useExpenseStore } from "../../stores/expenses";
import { useToastStore } from "../../stores/toast";
import ModeSelector from "../../components/expenses/ModeSelector.vue";
import ExpenseFormSection from "../../components/expenses/ExpenseFormSection.vue";
import ErrorMessage from "../../components/expenses/ErrorMessage.vue";
import FormActions from "../../components/expenses/FormActions.vue";

const router = useRouter();
const expenseStore = useExpenseStore();
const toastStore = useToastStore();

const mode = ref<'manual' | 'auto'>('manual');
const isProcessing = ref(false);
const errors = ref<{ [key: string]: string }>({});
const generalError = computed(() => errors.value.general || expenseStore.error);

const handleSubmit = async () => {
  isProcessing.value = true;
  errors.value = {};

  if (!expenseStore.formData.amount || expenseStore.formData.amount <= 0) {
    errors.value.amount = "Le montant est requis et doit être positif.";
  }
  if (!expenseStore.formData.invoice_date) {
    errors.value.invoice_date = "La date est requise.";
  }

  if (Object.keys(errors.value).length > 0) {
    isProcessing.value = false;
    return;
  }

  const result = await expenseStore.createExpense();
  if (result) {
    toastStore.showToast("Dépense créée avec succès", "success");
    router.push("/expenses");
  } else {
    errors.value.general = expenseStore.error || "Une erreur est survenue lors de la création.";
  }
  isProcessing.value = false;
};

onUnmounted(() => {
  expenseStore.resetFormData();
});
</script>