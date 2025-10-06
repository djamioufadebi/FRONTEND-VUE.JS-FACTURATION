<template>
  <div class="space-y-8">
    <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div class="flex justify-between items-center mb-6">
          <h3 class="text-lg font-semibold text-slate-800">Informations Générales</h3>
          <button v-if="!isEditing" @click="toggleEditMode" class="btn btn-secondary">
              <PencilIcon class="h-4 w-4 mr-2" />
              Modifier
          </button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div class="md:col-span-2">
          <label class="info-label">Description</label>
          <p v-if="!isEditing" class="info-text">{{ props.expenseData.description || '-' }}</p>
          <input v-else type="text" v-model="localExpenseData.description" class="form-input" />
        </div>
        <div>
          <label class="info-label">Fournisseur</label>
          <p v-if="!isEditing" class="info-text">{{ props.expenseData.supplier || '-' }}</p>
          <input v-else type="text" v-model="localExpenseData.supplier" class="form-input" />
        </div>
        <div>
          <label class="info-label">Catégorie</label>
          <p v-if="!isEditing" class="info-text">{{ props.expenseData.category }}</p>
          <input v-else type="text" v-model="localExpenseData.category" class="form-input" />
        </div>
        <div>
          <label class="info-label">Date de la facture</label>
          <p v-if="!isEditing" class="info-text">{{ formatDate(props.expenseData.invoice_date) }}</p>
          <input v-else type="date" v-model="localExpenseData.invoice_date" class="form-input" />
        </div>
        <div>
          <label class="info-label">Numéro de facture</label>
          <p v-if="!isEditing" class="info-text">{{ props.expenseData.invoice_number || '-' }}</p>
          <input v-else type="text" v-model="localExpenseData.invoice_number" class="form-input" />
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 class="text-lg font-semibold text-slate-800 mb-6">Détails Financiers</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label class="info-label">Montant</label>
          <p v-if="!isEditing" class="info-text font-mono">{{ formatCurrency(props.expenseData.amount, props.expenseData.currency) }}</p>
          <input v-else type="number" step="0.01" v-model="localExpenseData.amount" class="form-input font-mono" />
        </div>
        <div>
          <label class="info-label">Devise</label>
          <p v-if="!isEditing" class="info-text">{{ props.expenseData.currency || '-' }}</p>
          <input v-else type="text" v-model="localExpenseData.currency" class="form-input" />
        </div>
        <div>
          <label class="info-label">Total Net</label>
          <p v-if="!isEditing" class="info-text font-mono">{{ formatCurrency(props.expenseData.total_net, props.expenseData.currency) }}</p>
          <input v-else type="number" step="0.01" v-model="localExpenseData.total_net" class="form-input font-mono" />
        </div>
        <div>
          <label class="info-label">Total Taxes</label>
          <p v-if="!isEditing" class="info-text font-mono">{{ formatCurrency(props.expenseData.total_taxes, props.expenseData.currency) }}</p>
          <input v-else type="number" step="0.01" v-model="localExpenseData.total_taxes" class="form-input font-mono" />
        </div>
        <div>
          <label class="info-label">Total TTC</label>
          <p v-if="!isEditing" class="info-text font-mono">{{ formatCurrency(props.expenseData.total_ttc, props.expenseData.currency) }}</p>
          <input v-else type="number" step="0.01" v-model="localExpenseData.total_ttc" class="form-input font-mono" />
        </div>
        <div>
          <label class="info-label">Méthode de paiement</label>
          <p v-if="!isEditing" class="info-text">{{ props.expenseData.payment_methode || '-' }}</p>
          <input v-else type="text" v-model="localExpenseData.payment_methode" class="form-input" />
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
       <h3 class="text-lg font-semibold text-slate-800 mb-6">Notes</h3>
       <div>
         <label class="info-label">Notes additionnelles</label>
         <p v-if="!isEditing" class="info-text whitespace-pre-wrap">{{ props.expenseData.notes || '-' }}</p>
         <textarea v-else v-model="localExpenseData.notes" rows="4" class="form-input"></textarea>
       </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useExpenseStore } from '../../stores/expenses';
import { PencilIcon } from '@heroicons/vue/24/outline';

interface Expense {
  description?: string;
  supplier?: string;
  category?: number | string;
  invoice_date?: string;
  invoice_number?: string;
  amount?: number;
  currency?: string;
  total_net?: number|undefined;
  total_taxes?: number|undefined;
  total_ttc?: number|undefined;
  status?: string;
  created_at?: string;
  updated_at?: string;
  payment_methode?: string;
  notes?: string;
}

const props = defineProps<{ 
  expenseData: Expense,
  isEditing: boolean 
}>();

const emit = defineEmits(['update:expenseData', 'update:isEditing']);
const expenseStore = useExpenseStore();

const localExpenseData = ref<Expense>({} as Expense);

watch(() => props.expenseData, (newVal) => {
  if (newVal) {
    localExpenseData.value = { ...newVal };
  }
}, { immediate: true, deep: true });

watch(localExpenseData, (newVal) => {
  emit('update:expenseData', newVal);
}, { deep: true });
const toggleEditMode = () => {
    emit('update:isEditing', true);
}

const formatCurrency = (value?: number, currency?: string) => {
  if (typeof value !== 'number' || value === null) return 'N/A';
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: currency || 'CAD' }).format(value);
};

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  return date.toLocaleDateString('fr-FR', options);
};
</script>

<style scoped>
.info-label { @apply block text-xs font-medium text-gray-500; }
.info-text { @apply mt-1 text-sm text-gray-900; }
.form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm; }
.btn { @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-secondary { @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-blue-500; }
</style>