<template>
  <TransitionRoot as="template" :show="true">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild
        as="template"
        enter="ease-out duration-300"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="ease-in duration-200"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <TransitionChild
            as="template"
            enter="ease-out duration-300"
            enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enter-to="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leave-from="opacity-100 translate-y-0 sm:scale-100"
            leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <DialogPanel class="modal-panel">
              <form @submit.prevent="handleSubmit">
                <div class="modal-header">
                  <div class="modal-icon">
                    <FileText class="h-6 w-6 text-blue-600" />
                  </div>
                  <div class="modal-title-section">
                    <DialogTitle as="h3" class="modal-title">
                      Facture spontanée
                    </DialogTitle>
                    <p class="modal-description">
                      Créez une facture sans feuille de temps avec montant libre
                    </p>
                  </div>
                  <button
                    type="button"
                    @click="$emit('close')"
                    class="modal-close"
                  >
                    <X class="h-5 w-5" />
                  </button>
                </div>

                <div class="modal-content">
                  <!-- Client Selection -->
                  <div class="form-section">
                    <h4 class="section-title">Informations client</h4>

                    <div class="form-group">
                      <label class="form-label">Client *</label>
                      <div class="client-selector">
                        <select
                          v-model="form.client_id"
                          @change="onClientChange"
                          class="form-select"
                          required
                        >
                          <option value="">Sélectionner un client</option>
                          <option
                            v-for="client in clientsStore.clients"
                            :key="client.id"
                            :value="client.id"
                          >
                            {{ client.name }}
                          </option>
                        </select>
                        <button
                          type="button"
                          @click="showNewClientForm = true"
                          class="btn btn-outline btn-sm"
                        >
                          <Plus class="w-4 h-4 mr-1" />
                          Nouveau
                        </button>
                      </div>
                    </div>

                    <!-- New Client Form -->
                    <div v-if="showNewClientForm" class="new-client-form">
                      <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                          <label class="form-label">Nom de l'entreprise *</label>
                          <input
                            v-model="newClient.name"
                            type="text"
                            class="form-input"
                            required
                          />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Email</label>
                          <input
                            v-model="newClient.email"
                            type="email"
                            class="form-input"
                          />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Téléphone</label>
                          <input
                            v-model="newClient.phone"
                            type="tel"
                            class="form-input"
                          />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Taux horaire (CAD)</label>
                          <input
                            v-model.number="newClient.hourly_rate"
                            type="number"
                            step="0.01"
                            class="form-input"
                          />
                        </div>
                      </div>
                      <div class="form-group">
                        <label class="form-label">Adresse</label>
                        <textarea
                          v-model="newClient.address"
                          rows="2"
                          class="form-input"
                        ></textarea>
                      </div>
                      <div class="new-client-actions">
                        <button
                          type="button"
                          @click="saveNewClient"
                          class="btn btn-primary btn-sm"
                        >
                          Ajouter client
                        </button>
                        <button
                          type="button"
                          @click="showNewClientForm = false"
                          class="btn btn-outline btn-sm"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Invoice Details -->
                  <div class="form-section">
                    <h4 class="section-title">Détails de la facture</h4>

                    <div class="grid grid-cols-2 gap-4">
                      <div class="form-group">
                        <label class="form-label">Date de facture *</label>
                        <input
                          v-model="form.invoice_date"
                          type="date"
                          class="form-input"
                          required
                        />
                      </div>
                      <div class="form-group">
                        <label class="form-label">Date d'échéance *</label>
                        <input
                          v-model="form.due_date"
                          type="date"
                          class="form-input"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Invoice Lines -->
                  <div class="form-section">
                    <div class="section-header">
                      <h4 class="section-title">Lignes de facturation</h4>
                      <button
                        type="button"
                        @click="addLine"
                        class="btn btn-outline btn-sm"
                      >
                        <Plus class="w-4 h-4 mr-1" />
                        Ajouter ligne
                      </button>
                    </div>

                    <div class="invoice-lines">
                      <div
                        v-for="(line, index) in form.lines"
                        :key="index"
                        class="invoice-line"
                      >
                        <div class="line-fields">
                          <div class="form-group">
                            <label class="form-label">Description *</label>
                            <input
                              v-model="line.description"
                              type="text"
                              class="form-input"
                              placeholder="Description du service/produit"
                              required
                            />
                          </div>
                          <div class="form-group">
                            <label class="form-label">Quantité *</label>
                            <input
                              v-model.number="line.quantity"
                              type="number"
                              step="0.01"
                              min="0"
                              class="form-input"
                              @input="calculateLineTotal(index)"
                              required
                            />
                          </div>
                          <div class="form-group">
                            <label class="form-label">Prix unitaire (CAD) *</label>
                            <input
                              v-model.number="line.unit_price"
                              type="number"
                              step="0.01"
                              min="0"
                              class="form-input"
                              @input="calculateLineTotal(index)"
                              required
                            />
                          </div>
                          <div class="form-group">
                            <label class="form-label">Total</label>
                            <input
                              :value="formatCurrency(line.total_amount)"
                              type="text"
                              class="form-input"
                              readonly
                            />
                          </div>
                        </div>
                        <button
                          v-if="form.lines.length > 1"
                          type="button"
                          @click="removeLine(index)"
                          class="remove-line-btn"
                        >
                          <Trash2 class="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Tax Options -->
                  <div class="form-section">
                    <h4 class="section-title">Options fiscales</h4>

                    <div class="tax-options">
                      <label class="checkbox-label">
                        <input
                          v-model="form.include_taxes"
                          type="checkbox"
                          class="form-checkbox"
                        />
                        <span>Appliquer les taxes (TPS 5% + TVQ 9.975%)</span>
                      </label>
                    </div>
                  </div>

                  <!-- Invoice Summary -->
                  <div class="form-section">
                    <div class="invoice-summary">
                      <div class="summary-row">
                        <span class="summary-label">Sous-total :</span>
                        <span class="summary-value">{{ formatCurrency(subtotal) }}</span>
                      </div>
                      <div v-if="form.include_taxes" class="summary-row">
                        <span class="summary-label">TPS (5%) :</span>
                        <span class="summary-value">{{ formatCurrency(taxes.tps) }}</span>
                      </div>
                      <div v-if="form.include_taxes" class="summary-row">
                        <span class="summary-label">TVQ (9.975%) :</span>
                        <span class="summary-value">{{ formatCurrency(taxes.tvq) }}</span>
                      </div>
                      <div class="summary-row total-row">
                        <span class="summary-label">Total TTC :</span>
                        <span class="summary-value">{{ formatCurrency(total) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="modal-actions">
                  <button
                    type="button"
                    @click="$emit('close')"
                    class="btn btn-secondary"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    :disabled="saving"
                    class="btn btn-primary"
                  >
                    {{ saving ? 'Création...' : 'Créer la facture' }}
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { format, addDays } from 'date-fns'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot
} from '@headlessui/vue'
import {
  FileText,
  X,
  Plus,
  Trash2
} from 'lucide-vue-next'
import { useClientsStore } from '../../stores/clients'
import { useInvoicesStore } from '../../stores/invoices'
import type { InvoiceLine } from '../../stores/invoices'

interface Emits {
  (e: 'close'): void
  (e: 'save', invoice: any): void
}

const emit = defineEmits<Emits>()

const clientsStore = useClientsStore()
const invoicesStore = useInvoicesStore()

const saving = ref(false)
const showNewClientForm = ref(false)

const form = reactive({
  client_id: '',
  invoice_date: format(new Date(), 'yyyy-MM-dd'),
  due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
  include_taxes: true,
  lines: [
    {
      description: '',
      quantity: 1,
      unit_price: 0,
      total_amount: 0
    }
  ] as InvoiceLine[]
})

const newClient = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  hourly_rate: 0,
  status: 'active'
})

const subtotal = computed(() => {
  return form.lines.reduce((sum, line) => sum + line.total_amount, 0)
})

const taxes = computed(() => {
  return invoicesStore.calculateTaxes(subtotal.value, form.include_taxes)
})

const total = computed(() => {
  return taxes.value.total_ttc
})

const calculateLineTotal = (index: number) => {
  const line = form.lines[index]
  line.total_amount = line.quantity * line.unit_price
}

const addLine = () => {
  form.lines.push({
    description: '',
    quantity: 1,
    unit_price: 0,
    total_amount: 0
  })
}

const removeLine = (index: number) => {
  form.lines.splice(index, 1)
}

const onClientChange = () => {
  const client = clientsStore.clients.find(c => c.id?.toString() === form.client_id)
  if (client && form.lines.length === 1 && !form.lines[0].unit_price) {
    form.lines[0].unit_price = client.hourly_rate
    calculateLineTotal(0)
  }
}

const saveNewClient = async () => {
  const success = await clientsStore.saveClient(newClient)
  if (success) {
    showNewClientForm.value = false
    // Select the newly created client
    const newClientData = clientsStore.clients[clientsStore.clients.length - 1]
    form.client_id = newClientData.id?.toString() || ''

    // Reset form
    Object.assign(newClient, {
      name: '',
      email: '',
      phone: '',
      address: '',
      hourly_rate: 0,
      status: 'active'
    })
  }
}

const handleSubmit = async () => {
  saving.value = true
  try {
    const selectedClient = clientsStore.clients.find(c => c.id?.toString() === form.client_id)

    const invoiceData = {
      client_id: parseInt(form.client_id),
      client_name: selectedClient?.name,
      client_email: selectedClient?.email,
      client_address: selectedClient?.address,
      client_phone: selectedClient?.phone,
      invoice_date: form.invoice_date,
      issue_date: form.invoice_date,
      due_date: form.due_date,
      status: 'draft' as const,
      lines: form.lines.filter(line => line.description && line.quantity > 0),
      include_taxes: form.include_taxes
    }

    emit('save', invoiceData)
  } finally {
    saving.value = false
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

// Watch for line changes to recalculate totals
watch(() => form.lines, () => {
  form.lines.forEach((line, index) => {
    if (line.quantity && line.unit_price) {
      calculateLineTotal(index)
    }
  })
}, { deep: true })
</script>

<style scoped>
.modal-panel {
  @apply relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl;
}

.modal-header {
  @apply flex items-start justify-between p-6 border-b border-gray-200;
}

.modal-icon {
  @apply mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100;
}

.modal-title-section {
  @apply flex-1 ml-4;
}

.modal-title {
  @apply text-lg font-medium leading-6 text-gray-900;
}

.modal-description {
  @apply mt-2 text-sm text-gray-500;
}

.modal-close {
  @apply text-gray-400 hover:text-gray-600 transition-colors;
}

.modal-content {
  @apply p-6 space-y-6 max-h-96 overflow-y-auto;
}

.form-section {
  @apply space-y-4;
}

.section-title {
  @apply text-base font-medium text-gray-900;
}

.section-header {
  @apply flex justify-between items-center;
}

.form-group {
  @apply space-y-1;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500;
}

.form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500;
}

.form-checkbox {
  @apply rounded border-gray-300 text-blue-600 focus:ring-blue-500;
}

.client-selector {
  @apply flex space-x-3;
}

.client-selector select {
  @apply flex-1;
}

.new-client-form {
  @apply p-4 bg-gray-50 rounded-lg space-y-4;
}

.new-client-actions {
  @apply flex space-x-3;
}

.invoice-lines {
  @apply space-y-4;
}

.invoice-line {
  @apply flex items-start space-x-4 p-4 bg-gray-50 rounded-lg;
}

.line-fields {
  @apply flex-1 grid grid-cols-4 gap-4;
}

.remove-line-btn {
  @apply p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors;
}

.tax-options {
  @apply space-y-3;
}

.checkbox-label {
  @apply flex items-center space-x-2 cursor-pointer;
}

.invoice-summary {
  @apply bg-gray-50 p-4 rounded-lg space-y-2;
}

.summary-row {
  @apply flex justify-between items-center;
}

.summary-label {
  @apply text-sm text-gray-600;
}

.summary-value {
  @apply text-sm font-medium text-gray-900;
}

.total-row {
  @apply border-t border-gray-200 pt-2 mt-2;
}

.total-row .summary-label,
.total-row .summary-value {
  @apply text-base font-semibold text-gray-900;
}

.modal-actions {
  @apply flex justify-end space-x-3 px-6 py-4 bg-gray-50;
}

.btn {
  @apply inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-primary {
  @apply text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 disabled:opacity-50;
}

.btn-secondary {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500;
}

.btn-outline {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500;
}

.btn-sm {
  @apply px-3 py-1.5 text-xs;
}
</style>