<template>
  <div>
    <h3 class="text-lg font-semibold text-gray-800 mb-6">Informations de la dépense</h3>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
      
      <div class="md:col-span-2">
        <label for="description" class="form-label">Description</label>
        <input id="description" v-model="expenseStore.formData.description" type="text" class="form-input" placeholder="Ex. Repas d'affaires avec client">
      </div>

      <div>
        <label for="invoice_number" class="form-label">Numéro de facture</label>
        <input id="invoice_number" v-model="expenseStore.formData.invoice_number" type="text" class="form-input" placeholder="Ex. 123456">
      </div>
      
      <div>
        <label for="category" class="form-label">Catégorie</label>
        <input id="category" v-model="expenseStore.formData.category" type="text" class="form-input" placeholder="Ex. Repas d'affaires avec client">
      </div>

      <div>
        <label for="supplier" class="form-label">Fournisseur</label>
        <input id="supplier" v-model="expenseStore.formData.supplier" type="text" class="form-input" placeholder="Ex. Restaurant Le Grand Bleu">
      </div>

      <div>
        <label for="amount" class="form-label">Montant *</label>
        <input id="amount" v-model.number="expenseStore.formData.amount" type="number" step="0.01" class="form-input" required placeholder="0.00">
        <p v-if="errors.amount" class="form-error">{{ errors.amount }}</p>
      </div>

      <div>
        <label for="invoice_date" class="form-label">Date *</label>
        <input id="invoice_date" v-model="expenseStore.formData.invoice_date" type="date" class="form-input" required>
        <p v-if="errors.invoice_date" class="form-error">{{ errors.invoice_date }}</p>
      </div>

      <div>
        <label for="currency" class="form-label">Devise</label>
        <select id="currency" v-model="expenseStore.formData.currency" class="form-input">
            <option>USD</option>
            <option>CAD</option>
            <option>EUR</option>
            <option>XOF</option>
        </select>
      </div>

            
      <div>
        <label for="total_taxes" class="form-label">Taxes</label>
        <input id="total_taxes" v-model.number="expenseStore.formData.total_taxes" type="number" step="0.01" class="form-input" placeholder="0.00">
      </div>
      
      <div>
        <label for="total_net" class="form-label">Total Net</label>
        <input id="total_net" v-model.number="expenseStore.formData.total_net" type="number" step="0.01" class="form-input" placeholder="0.00">
      </div>

            
      <div>
        <label for="total_ttc" class="form-label">Total TTC</label>
        <input id="total_ttc" v-model.number="expenseStore.formData.total_ttc" type="number" step="0.01" class="form-input" placeholder="0.00">
      </div>

            
      <div>
        <label for="payment_methode" class="form-label">Méthode de paiement</label>
        <input id="payment_methode" v-model="expenseStore.formData.payment_methode" type="text" class="form-input" placeholder="Ex. Virement">
      </div>

      

      <div class="md:col-span-2">
        <label for="notes" class="form-label">Notes</label>
        <textarea id="notes" v-model="expenseStore.formData.notes" rows="3" class="form-input" placeholder="Notes additionnelles..."></textarea>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useExpenseStore } from '../../stores/expenses';
defineProps<{ errors: { [key: string]: string } }>();
const expenseStore = useExpenseStore();
</script>

<style scoped>
.form-label { @apply block text-sm font-medium text-gray-700 mb-1; }
.form-input { @apply block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm; }
.form-error { @apply mt-1 text-sm text-red-600; }
</style>
