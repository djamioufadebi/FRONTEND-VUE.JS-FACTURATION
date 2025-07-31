<template>
  <TransitionRoot as="template" :show="true">
    <Dialog as="div" class="relative z-50" @close="$emit('close')">
      <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0" enter-to="opacity-100" leave="ease-in duration-200" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <TransitionChild as="template" enter="ease-out duration-300" enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95" enter-to="opacity-100 translate-y-0 sm:scale-100" leave="ease-in duration-200" leave-from="opacity-100 translate-y-0 sm:scale-100" leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
            <DialogPanel class="modal-panel">
              <div class="modal-header">
                <div class="modal-icon">
                  <FileText class="h-6 w-6 text-blue-600" />
                </div>
                <div class="modal-title-section">
                  <DialogTitle as="h3" class="modal-title">
                    Facture spontanée
                  </DialogTitle>
                  <p class="modal-description">
                    Génération automatique basée sur l'horaire et le taux horaire du client
                  </p>
                </div>
                <button type="button" @click="$emit('close')" class="modal-close" :disabled="saving">
                  <X class="h-5 w-5" />
                </button>
              </div>

              <div v-if="error" class="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                {{ error }}
              </div>

              <div v-if="clientsLoading" class="mx-6 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                Chargement des clients...
              </div>

              <div class="modal-content">
                <div class="form-section">
                  <h4 class="section-title">Informations client</h4>

                  <div class="client-selector">
                    <div class="form-group flex-1">
                      <label for="client_id" class="form-label">Client *</label>
                      <select
                        id="client_id"
                        v-model="form.client_id"
                        required
                        class="form-select"
                        :disabled="saving || clientsLoading"
                        @change="updateClientPreview"
                      >
                        <option value="">Sélectionner un client</option>
                        <option v-for="client in clientsStore.clients" :key="client.id" :value="client.id.toString()">
                          {{ client.name }}
                        </option>
                      </select>
                    </div>
                    <button
                      type="button"
                      class="btn btn-outline btn-sm self-end mb-2 ml-3"
                      @click="showNewClientForm = true"
                      :disabled="saving || clientsLoading"
                    >
                      <Plus class="h-4 w-4 mr-2" /> Nouveau client
                    </button>
                  </div>

                  <div v-if="selectedClient" class="bg-gray-50 p-4 rounded-lg mt-4">
                    <h4 class="text-md font-medium text-gray-900">Aperçu du client</h4>
                    <div class="grid grid-cols-2 gap-4 mt-2 text-sm text-gray-600">
                      <div><strong>Nom :</strong> {{ selectedClient.name }}</div>
                      <div><strong>Taux horaire :</strong> {{ selectedClient.hourly_rate ? formatCurrency(Number(selectedClient.hourly_rate)) : 'Non défini' }}</div>
                      <div><strong>Horaire :</strong> {{ selectedClient.weekly_working_hours ? `${Number(selectedClient.weekly_working_hours)} heures/semaine` : 'Non défini' }}</div>
                      <div><strong>Email :</strong> {{ selectedClient.email || 'N/A' }}</div>
                      <div><strong>Devise :</strong> {{ selectedClient.currency || 'CAD' }}</div>
                    </div>
                  </div>

                  <div v-if="showNewClientForm" class="new-client-form">
                    <form @submit.prevent="saveNewClient">
                      <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                          <label class="form-label">Nom de l'entreprise *</label>
                          <input v-model="newClient.name" type="text" class="form-input" required :disabled="saving" />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Email</label>
                          <input v-model="newClient.email" type="email" class="form-input" :disabled="saving" />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Téléphone</label>
                          <input v-model="newClient.phone" type="tel" class="form-input" :disabled="saving" />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Taux horaire ({{ newClient.currency }}) *</label>
                          <input v-model.number="newClient.hourly_rate" type="number" step="0.01" min="0" class="form-input" required :disabled="saving" />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Horaire hebdomadaire (heures) *</label>
                          <input v-model.number="newClient.weekly_working_hours" type="number" step="1" min="0" class="form-input" required :disabled="saving" />
                        </div>
                        <div class="form-group">
                          <label class="form-label">Devise *</label>
                          <select v-model="newClient.currency" class="form-select" required :disabled="saving">
                            <option value="CAD">CAD</option>
                            <option value="XOF">XOF</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                          </select>
                        </div>
                      </div>
                      <div class="form-group">
                        <label class="form-label">Adresse</label>
                        <textarea v-model="newClient.address" rows="2" class="form-input" :disabled="saving"></textarea>
                      </div>
                      <div class="new-client-actions">
                        <button type="submit" class="btn btn-primary btn-sm" :disabled="saving || !isNewClientFormValid">
                          <span v-if="saving" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                          Ajouter client
                        </button>
                        <button type="button" @click="cancelNewClient" class="btn btn-outline btn-sm" :disabled="saving">
                          Annuler
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                <div class="form-section" v-if="form.client_id && selectedClient && isInvoiceValid">
                  <h4 class="section-title">Détails de la facture</h4>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="form-group">
                      <label class="form-label">Date de facture</label>
                      <input v-model="form.invoice_date" type="date" class="form-input" :disabled="saving" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Date d'échéance</label>
                      <input v-model="form.due_date" type="date" class="form-input" :disabled="saving" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Fréquence</label>
                      <select v-model="form.frequency" class="form-select" :disabled="saving">
                        <option value="weekly">Hebdomadaire</option>
                        <option value="monthly">Mensuel</option>
                      </select>
                    </div>
                  </div>

                  <div class="form-section mt-4">
                    <div class="tax-options">
                      <label class="checkbox-label">
                        <input v-model="form.include_taxes" type="checkbox" class="form-checkbox" :disabled="saving" />
                        <span>Appliquer les taxes (TPS 5% + TVQ 9.975%)</span>
                      </label>
                    </div>
                  </div>

                  <div class="invoice-summary mt-4">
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
                  class="btn btn-primary"
                  :disabled="saving || !form.client_id || !isInvoiceValid"
                  @click="saveInvoice"
                >
                  <span v-if="saving" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  Générer la facture
                </button>
                <button
                  type="button"
                  @click="$emit('close')"
                  class="btn btn-secondary"
                  :disabled="saving"
                >
                  Fermer
                </button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { format, addDays, addWeeks, lastDayOfMonth } from 'date-fns'
import { Dialog } from '@headlessui/vue'
import { DialogPanel } from '@headlessui/vue'
import {   DialogTitle } from '@headlessui/vue'
import {   TransitionChild } from '@headlessui/vue'
import {   TransitionRoot } from '@headlessui/vue'
import {FileText } from 'lucide-vue-next'
import { X } from 'lucide-vue-next'
import { Plus } from 'lucide-vue-next'
import { useClientStore } from '../../stores/clients'
import { useInvoiceStore } from '../../stores/invoices'
import type { InvoiceItem } from '../../stores/invoices'
import { useToastStore } from '../../stores/toast'

const toastStore = useToastStore()

interface Client {
  id: number
  name: string
  email?: string
  phone?: string
  address?: string
  hourly_rate?: number | string
  weekly_working_hours?: number | string
  currency?: string
  status?: string
  user_id?: number
  user?: {
    id: number
    first_name: string
    last_name: string
    email: string
    accountant_email: string
    is_active: boolean
    created_at: string
    updated_at: string
    roles: string[]
    permissions: string[]
  }
  invoices?: any[]
}

interface Emits {
  (e: 'close'): void
  (e: 'save', invoice: any): void
}

const emit = defineEmits<Emits>()

const clientsStore = useClientStore()
const invoicesStore = useInvoiceStore()

const saving = ref(false)
const clientsLoading = ref(true)
const showNewClientForm = ref(false)
const selectedClient = ref<Client | null>(null)
const error = ref<string>('')

const form = reactive({
  client_id: '',
  invoice_date: format(new Date(), 'yyyy-MM-dd'),
  due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
  date_to: '',
  frequency: 'weekly' as 'weekly' | 'monthly',
  include_taxes: true,
  lines: [] as InvoiceItem[]
})

const newClient = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  hourly_rate: 0,
  weekly_working_hours: 0,
  currency: 'CAD' as const,
  status: 'active' as const
})

const isNewClientFormValid = computed(() =>
  !!newClient.name &&
  newClient.hourly_rate > 0 &&
  newClient.weekly_working_hours >= 0 &&
  !!newClient.currency
)

const isInvoiceValid = computed(() => {
  if (!selectedClient.value) return false
  const hourlyRate = parseFloat(String(selectedClient.value.hourly_rate))
  const weeklyHours = parseInt(String(selectedClient.value.weekly_working_hours), 10)
  return !isNaN(hourlyRate) && hourlyRate > 0 && !isNaN(weeklyHours) && weeklyHours >= 0
})

const subtotal = computed(() => form.lines[0]?.total || 0)
const taxes = computed(() => {
  const result = invoicesStore.calculateTaxes(subtotal.value)
  return {
    tps: result.tps,
    tvq: result.tvq,
    totalTax: result.totalTax,
    total_ttc: result.total // Aligner avec total_ttc
  }
})
const total = computed(() => taxes.value.total_ttc || 0) // Utiliser total_ttc

const formatCurrency = (amount: number): string => {
  const currency = selectedClient.value?.currency || 'CAD'
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount)
}

const updateClientPreview = async () => {
  try {
    error.value = ''
    selectedClient.value = form.client_id
      ? clientsStore.clients.find(c => c.id.toString() === form.client_id) || null
      : null

    if (selectedClient.value) {
      const hourlyRate = parseFloat(String(selectedClient.value.hourly_rate))
      const weeklyHours = parseInt(String(selectedClient.value.weekly_working_hours), 10)
      if (isNaN(hourlyRate) || isNaN(weeklyHours)) {
        error.value = 'Les informations de taux horaire ou d\'horaire hebdomadaire du client sont manquantes ou invalides'
        form.lines = []
        return
      }
      generateInvoice()
    } else if (form.client_id) {
      error.value = 'Client non trouvé'
      form.lines = []
    }
  } catch (err) {
    error.value = 'Erreur lors de la récupération des informations du client'
    console.error('Erreur lors de la mise à jour de l\'aperçu du client:', err)
    form.lines = []
  }
}

const generateInvoice = () => {
  if (!selectedClient.value || !isInvoiceValid.value) {
    form.lines = []
    return
  }

  const quantity = form.frequency === 'weekly'
    ? parseInt(String(selectedClient.value.weekly_working_hours), 10)
    : parseInt(String(selectedClient.value.weekly_working_hours), 10) * 4
  const unitPrice = parseFloat(String(selectedClient.value.hourly_rate))
  const totalAmount = quantity * unitPrice

  form.lines = [{
    description: `Services pour ${selectedClient.value.name} (${form.frequency === 'weekly' ? 'semaine' : 'mois'})`,
    quantity,
    unit_price: unitPrice,
    total: totalAmount
  }]

  calculateDateTo()
}

/* const saveInvoice = async () => {
  if (!selectedClient.value || !form.client_id || !isInvoiceValid.value) {
    error.value = 'Veuillez sélectionner un client avec un taux horaire et un horaire hebdomadaire valides'
    return
  }

  try {
    saving.value = true
    error.value = ''

    const invoiceData = {
      client_id: parseInt(form.client_id),
      client_name: selectedClient.value.name,
      client_email: selectedClient.value.email,
      client_address: selectedClient.value.address,
      client_phone: selectedClient.value.phone,
      invoice_date: form.invoice_date,
      due_date: form.due_date,
      date_from: form.invoice_date,
      date_to: form.date_to,
      status: 'draft' as const,
      lines: form.lines,
      include_taxes: form.include_taxes,
      subtotal: subtotal.value,
      total_ttc: total.value,
      currency: selectedClient.value.currency || 'CAD'
    }

    await invoicesStore.createSpontaneousInvoice(invoiceData)
    emit('save', invoiceData)
    toastStore.showToast('Facture spontanée créé avec succès !', 'success');
    emit('close')
  } catch (err) {
    error.value = 'Erreur lors de la création de la facture'
    console.error('Erreur lors de l\'enregistrement de la facture:', err)
    form.lines = []
  } finally {
    saving.value = false
  }
} */

const saveInvoice = async () => {
  if (!selectedClient.value || !form.client_id || !isInvoiceValid.value || saving.value) {
    error.value = 'Veuillez sélectionner un client avec un taux horaire et un horaire hebdomadaire valides ou attendre la fin de l\'enregistrement'
    return
  }

  try {
    saving.value = true
    error.value = ''

    const invoiceData = {
      client_id: parseInt(form.client_id),
      invoice_date: form.invoice_date,
      due_date: form.due_date,
      date_from: form.invoice_date,
      date_to: form.date_to,
      status: 'draft' as const,
      lines: form.lines,
      include_taxes: form.include_taxes,
      subtotal: subtotal.value,
      total_ttc: total.value,
    }

    const newInvoice = await invoicesStore.createSpontaneousInvoice(invoiceData)
    if (newInvoice) {
      emit('save', newInvoice)
      toastStore.showToast('Facture spontanée créée avec succès !', 'success')
      emit('close')
    }
  } catch (err) {
    error.value = 'Erreur lors de la création de la facture: ' + (err instanceof Error ? err.message : String(err))
    console.error('Erreur lors de l\'enregistrement de la facture:', err)
    form.lines = []
  } finally {
    saving.value = false
  }
}

const saveNewClient = async () => {
  if (!isNewClientFormValid.value) {
    error.value = 'Veuillez remplir tous les champs requis'
    return
  }

  try {
    saving.value = true
    error.value = ''

    const success = await clientsStore.createClient(newClient)
    if (success) {
        toastStore.showToast('Client créé avec succès !', 'success');
      showNewClientForm.value = false
      const newClientData = clientsStore.clients[clientsStore.clients.length - 1]
      form.client_id = newClientData.id.toString()
      await updateClientPreview()

      Object.assign(newClient, {
        name: '',
        email: '',
        phone: '',
        address: '',
        hourly_rate: 0,
        weekly_working_hours: 0,
        currency: 'CAD' as const,
        status: 'active' as const
      })
    } else {
      error.value = 'Erreur lors de la création du client'
    }
  } catch (err) {
    error.value = 'Erreur lors de la création du client'
    console.error('Erreur lors de la création du client:', err)
  } finally {
    saving.value = false
  }
}

const cancelNewClient = () => {
  showNewClientForm.value = false
  Object.assign(newClient, {
    name: '',
    email: '',
    phone: '',
    address: '',
    hourly_rate: 0,
    weekly_working_hours: 0,
    currency: 'CAD' as const,
    status: 'active' as const
  })
  error.value = ''
}

const calculateDateTo = () => {
  if (!form.invoice_date) return
  const date = new Date(form.invoice_date)
  form.date_to = form.frequency === 'weekly'
    ? format(addWeeks(date, 1), 'yyyy-MM-dd')
    : format(lastDayOfMonth(date), 'yyyy-MM-dd')
}

onMounted(async () => {
  try {
    clientsLoading.value = true
    await clientsStore.fetchClients()
    console.log('Clients chargés:', clientsStore.clients) // Journal de débogage
  } catch (err) {
    error.value = 'Erreur lors du chargement des clients'
    console.error('Erreur lors du chargement des clients:', err)
  } finally {
    clientsLoading.value = false
  }
})

watch(() => form.client_id, () => updateClientPreview(), { immediate: true })
watch(() => form.frequency, () => generateInvoice())
watch(() => form.invoice_date, () => generateInvoice())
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
  @apply text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.modal-content {
  @apply p-6 space-y-6 max-h-[70vh] overflow-y-auto;
}

.form-section {
  @apply space-y-4;
}

.section-title {
  @apply text-base font-medium text-gray-900;
}

.form-group {
  @apply space-y-1;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input, .form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed;
}

.form-checkbox {
  @apply rounded border-gray-300 text-blue-600 focus:ring-blue-500;
}

.client-selector {
  @apply flex items-end space-x-3;
}

.new-client-form {
  @apply p-4 bg-gray-50 rounded-lg space-y-4;
}

.new-client-actions {
  @apply flex space-x-3;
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
  @apply flex justify-end space-x-3 px-6 py-4 bg-gray-50 border-t border-gray-200;
}

.btn {
  @apply inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-primary {
  @apply text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-secondary {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-outline {
  @apply text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-sm {
  @apply px-3 py-1.5 text-xs;
}
</style>