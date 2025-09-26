<template>
    <div class="fixed inset-0 z-50 overflow-y-auto" v-if="show">
      <div
        class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
      >
        <div
          class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          @click="$emit('close')"
          aria-hidden="true"
        ></div>
        <div
          class="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full"
        >
          <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4">
            <h3 class="text-xl leading-6 font-semibold">{{ modalTitle }}</h3>
          </div>
  
          <div class="bg-white px-6 py-6 dark:bg-gray-800 dark:text-white">
            <form @submit.prevent="handleSubmit" class="space-y-6">
              <div>
                <label for="clientSelect" class="block text-sm font-medium text-gray-700 mb-2"
                  >Client *</label
                >
                <div class="flex items-center space-x-4">
                  <div class="relative w-full">
                    <select
                      ref="clientSelect"
                      id="clientSelect"
                      v-model="form.client_id"
                      class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm"
                    >
                      <option value="" disabled>Sélectionner un client</option>
                      <option v-for="client in clients" :key="client.id" :value="client.id">
                        {{ client.name }}
                      </option>
                    </select>
                  </div>
                  <button
                    type="button"
                    @click="showAddClientForm = true"
                    class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Ajouter
                  </button>
                </div>
                 <p v-if="errors.client_id" class="mt-1 text-sm text-red-600">{{ errors.client_id }}</p>
              </div>
  
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                      <label for="issue_date" class="block text-sm font-medium text-gray-700 mb-1">Date d'émission *</label>
                      <input id="issue_date" type="date" v-model="form.issue_date" class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm" />
                      <p v-if="errors.issue_date" class="mt-1 text-sm text-red-600">{{ errors.issue_date }}</p>
                  </div>
                  <div>
                      <label for="due_date" class="block text-sm font-medium text-gray-700 mb-1">Date d'échéance *</label>
                      <input id="due_date" type="date" v-model="form.due_date" class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm" />
                      <p v-if="errors.due_date" class="mt-1 text-sm text-red-600">{{ errors.due_date }}</p>
                  </div>
              </div>
  
  
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Lignes de facture</label>
                <div class="space-y-4">
                  <transition-group name="list" tag="div" class="space-y-4">
                    <div
                      v-for="(line, index) in form.lines"
                      :key="index"
                      class="flex items-end space-x-4 p-2 border-b"
                    >
                      <div class="flex-1">
                        <label :for="'line-description-' + index" class="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                        <textarea
                          :id="'line-description-' + index"
                          v-model="line.description"
                          rows="1"
                          class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm"
                        ></textarea>
                      </div>
                      <div>
                        <label :for="'line-quantity-' + index" class="block text-sm font-medium text-gray-700 mb-1">Qté *</label>
                        <input
                          :id="'line-quantity-' + index"
                          v-model.number="line.quantity"
                          type="number"
                          min="0"
                          class="w-24 p-2.5 border border-gray-200 rounded-md shadow-sm"
                          @input="calculateLineTotal(index)"
                        />
                      </div>
                      <div>
                        <label :for="'line-unit-price-' + index" class="block text-sm font-medium text-gray-700 mb-1">Prix unit. *</label>
                        <input
                          :id="'line-unit-price-' + index"
                          v-model.number="line.unit_price"
                          type="number"
                          min="0"
                          step="0.01"
                          class="w-32 p-2.5 border border-gray-200 rounded-md shadow-sm"
                          @input="calculateLineTotal(index)"
                        />
                      </div>
                       <button
                        type="button"
                        @click="removeLine(index)"
                        class="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200"
                      >
                        <TrashIcon class="h-4 w-4" />
                      </button>
                    </div>
                  </transition-group>
                  <p v-if="errors.lines" class="mt-1 text-sm text-red-600">{{ errors.lines }}</p>
                  <button
                    type="button"
                    @click="addLine"
                    class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Ajouter une ligne
                  </button>
                </div>
              </div>
  
              <div class="mt-6 border-t pt-4">
                  <div class="space-y-3 text-right">
                      <div class="flex justify-between">
                          <span class="text-sm font-medium text-gray-600">Sous-total :</span>
                          <span class="text-sm font-medium text-gray-900">{{ subtotal.toFixed(2) }}</span>
                      </div>
                      <div class="flex justify-between">
                          <span class="text-sm font-medium text-gray-600">TPS ({{ invoiceStore.TPS_RATE }}%) :</span>
                          <span class="text-sm font-medium text-gray-900">{{ tpsAmount.toFixed(2) }}</span>
                      </div>
                      <div class="flex justify-between">
                          <span class="text-sm font-medium text-gray-600">TVQ ({{ invoiceStore.TVQ_RATE }}%) :</span>
                          <span class="text-sm font-medium text-gray-900">{{ tvqAmount.toFixed(2) }}</span>
                      </div>
                      <div class="border-t pt-3">
                          <div class="flex justify-between">
                              <span class="text-lg font-bold text-gray-900">Total :</span>
                              <span class="text-lg font-bold text-gray-900">{{ total.toFixed(2) }}</span>
                          </div>
                      </div>
                  </div>
              </div>
            </form>
          </div>
  
          <div class="bg-gray-50 px-6 py-4 sm:flex sm:flex-row-reverse">
            <button
              type="submit"
              @click="handleSubmit"
              :disabled="loading"
              class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
            >
              <span v-if="loading">Enregistrement...</span>
              <span v-else>{{ submitButtonText }}</span>
            </button>
            <button
              type="button"
              @click="$emit('close')"
              class="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 mr-3"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>

</template>

<script setup lang="ts">
  import { ref, reactive, computed, watch, nextTick } from "vue";
  import { TrashIcon } from "@heroicons/vue/24/outline";
  import { useInvoiceStore, type Invoice, type InvoiceItem } from "../../stores/invoices";
  import type { Client } from "../../stores/clients";

  // Type utilitaire: union des statuts possibles d'une facture
  type InvoiceStatus = Invoice['status'];

  interface Props {
    show: boolean;
    clients: Client[];
    invoiceToUpdate?: Invoice;
  }

  const emit = defineEmits<{
    (e: 'close'): void;
    (e: 'save', data: { data: Partial<Invoice>; id?: number }): void;
  }>();

  const props = defineProps<Props>();

  const invoiceStore = useInvoiceStore();
  const clientSelect = ref<HTMLSelectElement | null>(null);
  const showAddClientForm = ref(false); // Gère l'affichage du form d'ajout de client

  const getInitialFormState = (): {
    client_id: string;
    issue_date: string;
    due_date: string;
    lines: Omit<InvoiceItem, 'id'>[];
    notes: string;
    status: InvoiceStatus;
  } => ({
    client_id: "",
    issue_date: new Date().toISOString().split("T")[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    lines: [{ description: "", quantity: 1, unit_price: 0, total: 0 }] as Omit<InvoiceItem, 'id'>[],
    notes: "",
    status: 'draft' as InvoiceStatus,
  });
  
  const form = reactive<ReturnType<typeof getInitialFormState>>(getInitialFormState());
  const errors = ref<{ [key: string]: string }>({});

  const isUpdateMode = computed(() => !!props.invoiceToUpdate);
  const modalTitle = computed(() => isUpdateMode.value ? 'Modifier la Facture Rapide' : 'Créer une Facture Rapide');
  const submitButtonText = computed(() => isUpdateMode.value ? 'Mettre à jour' : 'Créer la facture');
  const subtotal = computed(() => form.lines.reduce((sum, line) => sum + (line.total || 0), 0));
  const tpsAmount = computed(() => subtotal.value * (invoiceStore.TPS_RATE / 100));
  const tvqAmount = computed(() => subtotal.value * (invoiceStore.TVQ_RATE / 100));
  const total = computed(() => subtotal.value + tpsAmount.value + tvqAmount.value);
  
  const calculateLineTotal = (index: number) => {
    const line = form.lines[index];
    line.total = (line.quantity || 0) * (line.unit_price || 0);
  };
  
  const addLine = () => {
    form.lines.push({ description: "", quantity: 1, unit_price: 0, total: 0 });
  };
  
  const removeLine = (index: number) => {
    if (form.lines.length > 1) {
      form.lines.splice(index, 1);
    }
  };
  
  const validateForm = () => {
    errors.value = {};
    if (!form.client_id) errors.value.client_id = 'Veuillez sélectionner un client';
    if (!form.issue_date) errors.value.issue_date = 'La date d\'émission est requise';
    if (!form.due_date) errors.value.due_date = 'La date d\'échéance est requise';
    if (new Date(form.due_date) < new Date(form.issue_date)) {
      errors.value.due_date = 'La date d\'échéance doit être postérieure à la date d\'émission';
    }
    if (form.lines.length === 0) errors.value.lines = 'Ajoutez au moins une ligne à la facture';
    
    form.lines.forEach((item, index) => {
      if (!item.description?.trim()) errors.value[`lines[${index}].description`] = 'La description est requise';
      if (!item.quantity || item.quantity <= 0) errors.value[`lines[${index}].quantity`] = 'La quantité doit être > 0';
      if (item.unit_price < 0) errors.value[`lines[${index}].unit_price`] = 'Le prix doit être >= 0';
    });
    
    return Object.keys(errors.value).length === 0;
  };
  
  const handleSubmit = () => {
    if (!validateForm()) return;
  
    const payload: Partial<Invoice> = {
      client_id: Number(form.client_id),
      issue_date: form.issue_date,
      invoice_date: form.issue_date, 
      due_date: form.due_date,
      notes: form.notes,
      status: form.status,
      lines: form.lines,
      subtotal: subtotal.value,
      tax_amount: tpsAmount.value + tvqAmount.value,
      total: total.value,
      spontaneous: true,
    };
    
    emit("save", {
      data: payload,
      id: isUpdateMode.value ? props.invoiceToUpdate?.id : undefined,
    });
  };
  
  const resetForm = () => {
      Object.assign(form, getInitialFormState());
      errors.value = {};
  };
  
  const populateForm = (invoice: Invoice) => {
      form.client_id = invoice.client_id.toString();
      form.issue_date = invoice.issue_date || invoice.invoice_date;
      form.due_date = invoice.due_date;
      form.notes = invoice.notes || '';
      form.lines = invoice.lines.map(line => ({
          description: line.description,
          quantity: line.quantity,
          unit_price: line.unit_price,
          total: line.total
      }));
  };
  
  watch(() => props.show, (newValue) => {
    if (newValue) {
      nextTick(() => {
        if (isUpdateMode.value && props.invoiceToUpdate) {
          populateForm(props.invoiceToUpdate);
        } else {
          resetForm();
        }
      });
    } else {
      // destroySelect2();
    }
  });
  </script>
  
  <style scoped>
  .select2-container--default .select2-selection--single {
    @apply border border-gray-200 rounded-md shadow-sm p-2.5 text-sm;
  }
  .select2-container--default .select2-selection--single:focus {
    @apply ring-2 ring-blue-500 border-transparent;
  }
  .select2-container--default .select2-selection--single .select2-selection__rendered {
    @apply text-gray-900;
  }
  .select2-container--default .select2-selection--single .select2-selection__arrow {
    @apply right-2 top-1/2 transform -translate-y-1/2;
  }
  .select2-container--default .select2-dropdown {
    @apply border border-gray-200 rounded-md shadow-lg bg-white z-[1001];
  }
  .select2-container--default .select2-results__option--highlighted[aria-selected] {
    @apply bg-blue-600 text-white;
  }
  .select2-container--default .select2-results__option {
    @apply text-sm text-gray-900;
  }
  </style>