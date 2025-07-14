<template>
    <div class="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
      <h3 class="text-xl font-semibold text-gray-900 mb-8">Informations de la dépense</h3>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
          <input
            id="description"
            v-model="expenseStore.formData.description"
            type="text"
            class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
            :class="{ 'border-red-500': errors.description }"
            placeholder="Ex. Achat de matériel"
            :disabled="isProcessing"
            @input="handleInput('description', $event)"
          />
          <p v-if="errors.description" class="mt-1 text-sm text-red-600">{{ errors.description }}</p>
        </div>
        <div>
          <label for="amount" class="block text-sm font-medium text-gray-700">Montant *</label>
          <div class="mt-2 relative rounded-lg shadow-sm">
            <input
              id="amount"
              v-model.number="expenseStore.formData.amount"
              type="number"
              min="0.01"
              step="0.01"
              required
              class="pl-10 block w-full px-5 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
              :class="{ 'border-red-500': errors.amount }"
              placeholder="0.00"
              :disabled="isProcessing"
              @input="handleAmountInput($event)"
            />
          </div>
          <p v-if="errors.amount" class="mt-1 text-sm text-red-600">{{ errors.amount }}</p>
        </div>

        <div>
          <label for="invoice_date" class="block text-sm font-medium text-gray-700">Date *</label>
          <input
            id="invoice_date"
            v-model="expenseStore.formData.invoice_date"
            type="date"
            required
            max="today"
            class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
            :class="{ 'border-red-500': errors.invoice_date }"
            :disabled="isProcessing"
            @input="handleInput('invoice_date', $event)"
          />
          <p v-if="errors.invoice_date" class="mt-1 text-sm text-red-600">{{ errors.invoice_date }}</p>
        </div>

        <div>
          <label for="category" class="block text-sm font-medium text-gray-700">Catégorie *</label>
          <input
            id="category"
            v-model="expenseStore.formData.category"
            type="text"
            required
            class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
            :class="{ 'border-red-500': errors.category }"
            placeholder="Ex. Transport, Fournitures, etc."
            :disabled="isProcessing"
            @input="handleInput('category', $event)"
          />
          <p v-if="errors.category" class="mt-1 text-sm text-red-600">{{ errors.category }}</p>
        </div>
        <div>
          <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
          <select
            id="currency"
            v-model="expenseStore.formData.currency"
            class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm appearance-none bg-white"
            :class="{ 'border-red-500': errors.currency }"
            :disabled="isProcessing"
          >
            <option value="">Sélectionner une devise</option>
            <option v-for="currency in currencies" :key="currency" :value="currency">
              {{ currency }}
            </option>
          </select>
          <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
        </div>
        <div>
          <label for="supplier" class="block text-sm font-medium text-gray-700">Fournisseur</label>
          <input
            id="supplier"
            v-model="expenseStore.formData.supplier"
            type="text"
            class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
            :class="{ 'border-red-500': errors.supplier }"
            placeholder="Ex. Fournisseur XYZ"
            :disabled="isProcessing"
            @input="handleInput('supplier', $event)"
          />
          <p v-if="errors.supplier" class="mt-1 text-sm text-red-600">{{ errors.supplier }}</p>
        </div>

        <div class="lg:col-span-2">
          <label for="notes" class="block text-sm font-medium text-gray-700">Notes</label>
          <textarea
            id="notes"
            v-model="expenseStore.formData.notes"
            rows="4"
            class="mt-2 block w-full px-5 py-3 rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
            :class="{ 'border-red-500': errors.notes }"
            placeholder="Notes additionnelles..."
            :disabled="isProcessing"
            @input="handleInput('notes', $event)"
          ></textarea>
          <p v-if="errors.notes" class="mt-1 text-sm text-red-600">{{ errors.notes }}</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, defineProps, defineEmits, watch } from 'vue';
  import { debounce } from 'lodash';
  import { useExpenseStore } from '../../stores/expenses';

  const props = defineProps<{ isProcessing: boolean }>();
  const emit = defineEmits(['validate-amount']);

  const expenseStore = useExpenseStore();

  const errors = ref<{ [key: string]: string }>({});

  const currencies = ['USD', 'CAD'];
  /* const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'CHF']; */

  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'description':
        if (!value.trim() && props.isProcessing) errors.value[field] = 'La description est requise.';
        else if (value.length > 1000) errors.value[field] = 'La description ne doit pas dépasser 1000 caractères.';
        else delete errors.value[field];
        break;
      case 'invoice_date':
        if (!value && props.isProcessing) errors.value[field] = 'La date est requise.';
        else if (new Date(value) > new Date()) errors.value[field] = 'La date doit être aujourd’hui ou antérieure.';
        else delete errors.value[field];
        break;
      case 'supplier':
        if (value.length > 255) errors.value[field] = 'Le fournisseur ne doit pas dépasser 255 caractères.';
        else delete errors.value[field];
        break;
      case 'notes':
        if (value.length > 1000) errors.value[field] = 'Les notes ne doivent pas dépasser 1000 caractères.';
        else delete errors.value[field];
        break;
      case 'currency':
        if (value && value.length > 3) errors.value[field] = 'La devise doit être au format ISO 4217 (ex. "USD").';
        else delete errors.value[field];
        break;
      case 'category':
        if (!value.trim() && props.isProcessing) errors.value[field] = 'La catégorie est requise.';
        else delete errors.value[field];
        break;
    }
  };

  const handleInput = (field: string, event: Event) => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    validateField(field, target?.value || '');
  };

  const handleAmountInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    emit('validate-amount', { target: { value: target?.value || '' } });
  };

  // Débouncer pour les champs du formulaire
  watch(() => expenseStore.formData.description, debounce((newValue) => {
    validateField('description', newValue || '');
  }, 300));
  watch(() => expenseStore.formData.amount, debounce((newValue) => {
    emit('validate-amount', { target: { value: newValue || '' } });
  }, 300));
  watch(() => expenseStore.formData.invoice_date, debounce((newValue) => {
    validateField('invoice_date', newValue || '');
  }, 300));
  watch(() => expenseStore.formData.supplier, debounce((newValue) => {
    validateField('supplier', newValue || '');
  }, 300));
  watch(() => expenseStore.formData.notes, debounce((newValue) => {
    validateField('notes', newValue || '');
  }, 300));
  watch(() => expenseStore.formData.currency, debounce((newValue) => {
    validateField('currency', newValue || '');
  }, 300));
  watch(() => expenseStore.formData.category, debounce((newValue) => {
    validateField('category', newValue || '');
  }, 300));

  // Synchronisation avec les erreurs du store
  watch(() => expenseStore.error, (newError) => {
    if (newError) errors.value.general = newError;
  });
  </script>