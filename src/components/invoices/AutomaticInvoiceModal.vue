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
                    Facture Automatique
                  </DialogTitle>
                  <p class="modal-description">
                    Génération de facture automatique basée sur les feuilles de temps du client pour le mois sélectionné
                  </p>
                </div>
                <button type="button" @click="$emit('close')" class="modal-close" :disabled="saving">
                  <X class="h-5 w-5" />
                </button>
              </div>

              <div v-if="error" class="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                {{ error }}
              </div>

              <div v-if="clientsLoading || timesheetsLoading" class="mx-6 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                Chargement en cours...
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
                        ref="clientSelect"
                        class="form-select"
                        :disabled="saving || clientsLoading"
                        @change="updateClientPreview"
                      >
                        <option value="">Sélectionner un client</option>
                        <option v-for="client in filteredClients" :key="client.id" :value="client.id.toString()">
                          {{ client.name }}
                        </option>
                      </select>
                    </div>
                    <button
                      type="button"
                      class="btn btn-outline btn-sm self-end mb-2 ml-3 bg-blue-500"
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
                          <label class="form-label">Devise *</label>
                          <select v-model="newClient.currency" class="form-select" required :disabled="saving">
                            <option value="CAD">CAD</option>
                            <option value="XOF">XOF</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                          </select>
                        </div>
                        <div class="form-group">
                          <label class="form-label">Adresse</label>
                          <textarea v-model="newClient.address" rows="2" class="form-input" :disabled="saving"></textarea>
                        </div>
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

                <div class="form-section" v-if="form.client_id && selectedClient">
                  <h4 class="section-title">Période de la facture</h4>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="form-group">
                      <label class="form-label">Année *</label>
                      <select v-model="form.year" class="form-select" :disabled="saving" @change="fetchTimesheetsForPeriod">
                        <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Mois *</label>
                      <select v-model="form.month" class="form-select" :disabled="saving" @change="fetchTimesheetsForPeriod">
                        <option v-for="(m, index) in months" :key="index" :value="index + 1">{{ m }}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div class="form-section mt-4" v-if="weeklyTimesheets.length > 0">
                  <h4 class="section-title">Résumé des feuilles de temps</h4>
                  <div class="bg-gray-50 p-4 rounded-lg">
                    <table class="w-full text-sm text-gray-600">
                      <thead>
                        <tr class="border-b">
                          <th class="py-2 text-left">Date From</th>
                          <th class="py-2 text-left">Date To</th>
                          <th class="py-2 text-right">Hours/Days</th>
                          <th class="py-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="timesheet in weeklyTimesheets" :key="timesheet.timesheet_id" class="border-b">
                          <td class="py-2">{{ timesheet.start_date ? formatDate(timesheet.start_date) : 'Date inconnue' }}</td>
                          <td class="py-2">{{ timesheet.end_date ? formatDate(timesheet.end_date) : 'Date inconnue' }}</td>
                          <td class="py-2 text-right">{{ Number(timesheet.total_hours).toFixed(2) }}</td>
                          <td class="py-2 text-right">{{ formatCurrency(Number(timesheet.total_amount)) }}</td>
                        </tr>
                      </tbody>
                      <tfoot>
                        <tr class="font-semibold">
                          <td class="py-2" colspan="2">Total</td>
                          <td class="py-2 text-right">{{ totalHours.toFixed(2) }}</td>
                          <td class="py-2 text-right">{{ formatCurrency(subtotal) }}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div class="form-section mt-4" v-if="form.client_id && selectedClient">
                  <div class="tax-options mt-4">
                    <label class="checkbox-label">
                      <input v-model="form.include_taxes" type="checkbox" class="form-checkbox" :disabled="saving" />
                      <span>Appliquer les taxes (TPS 5% + TVQ 9.975%)</span>
                    </label>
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
import { reactive, computed, watch, onMounted, ref } from 'vue'
import { format, startOfMonth, endOfMonth, addDays, min, max, isWithinInterval } from 'date-fns'
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue'
import { FileText, X, Plus } from 'lucide-vue-next'
import { useClientStore } from '../../stores/clients'
import { useInvoiceStore } from '../../stores/invoices'
import { useTimesheetStore, type TimesheetEntry } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'
import type { Client, InvoiceItem } from '../../types'

const toastStore = useToastStore()
const clientsStore = useClientStore()
const invoicesStore = useInvoiceStore()
const timesheetsStore = useTimesheetStore()

interface Emits {
  (e: 'close'): void
  (e: 'save', invoice: any): void
}

const emit = defineEmits<Emits>()

const saving = ref(false)
const clientsLoading = ref(true)
const timesheetsLoading = ref(false)
const showNewClientForm = ref(false)
const selectedClient = ref<Client | null>(null)
const error = ref<string>('')
const timesheets = ref<TimesheetEntry[]>([])

interface WeeklyTimesheet {
  timesheet_id: number
  start_date: string
  end_date: string
  total_hours: number
  total_amount: number
}

const selectedPeriod = computed(() => {
  if (!form.year || !form.month) return null
  const year = parseInt(form.year)
  const month = form.month - 1 // month is 1-based in form, 0-based in Date
  return {
    start: startOfMonth(new Date(year, month, 1)),
    end: endOfMonth(new Date(year, month, 1))
  }
})

const timesheetEntries = computed(() => {
  const period = selectedPeriod.value
  if (!period) return []
  
  return timesheets.value.filter(entry => {
    if (!entry.is_billable || !entry.date || isNaN(Number(entry.hours)) || isNaN(Number(entry.total))) {
      return false
    }
    const entryDate = new Date(entry.date)
    return isWithinInterval(entryDate, {
      start: period.start,
      end: period.end
    })
  })
})

const weeklyTimesheets = computed(() => {
  const groupedByTimesheet = timesheetEntries.value.reduce((acc, entry) => {
    if (!entry.timesheet_id) return acc
    if (!acc[entry.timesheet_id]) {
      acc[entry.timesheet_id] = []
    }
    acc[entry.timesheet_id].push(entry)
    return acc
  }, {} as Record<number, TimesheetEntry[]>)

  return Object.entries(groupedByTimesheet).map(([timesheet_id, entries]) => {
    const dates = entries
      .map(entry => new Date(entry.date))
      .filter(date => !isNaN(date.getTime()))
    const start_date = dates.length > 0 ? format(min(dates), 'yyyy-MM-dd') : ''
    const end_date = dates.length > 0 ? format(max(dates), 'yyyy-MM-dd') : ''
    const total_hours = entries.reduce((sum, entry) => sum + Number(entry.hours), 0)
    const total_amount = entries.reduce((sum, entry) => sum + Number(entry.total), 0)
    return { timesheet_id, start_date, end_date, total_hours, total_amount }
  }).filter(ts => ts.start_date && ts.end_date && ts.total_hours > 0)
})

const form = reactive({
  client_id: '',
  invoice_date: format(new Date(), 'yyyy-MM-dd'),
  due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
  year: format(new Date(), 'yyyy'),
  month: parseInt(format(new Date(), 'M')),
  include_taxes: true,
  lines: [] as InvoiceItem[]
})

const newClient = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  hourly_rate: 0,
  currency: 'CAD' as const,
  status: 'active' as const
})

const years = computed(() => {
  const currentYear = new Date().getFullYear()
  return Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString())
})

const months = computed(() => [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
])

const filteredClients = computed(() => {
  return clientsStore.clients?.filter(c => c.spontaneous === false) || []
})

const isNewClientFormValid = computed(() =>
  !!newClient.name && newClient.hourly_rate > 0 && !!newClient.currency
)

const isInvoiceValid = computed(() => {
  if (!selectedClient.value || !form.client_id) return false
  const hourlyRate = parseFloat(String(selectedClient.value.hourly_rate))
  return !isNaN(hourlyRate) && hourlyRate > 0 && timesheetEntries.value.length > 0
})

const totalHours = computed(() => {
  return weeklyTimesheets.value.reduce((sum, ts) => sum + Number(ts.total_hours), 0)
})

const subtotal = computed(() => {
  return weeklyTimesheets.value.reduce((sum, ts) => sum + Number(ts.total_amount), 0)
})

const taxes = computed(() => {
  const tps = subtotal.value * (invoicesStore.TPS_RATE / 100)
  const tvq = subtotal.value * (invoicesStore.TVQ_RATE / 100)
  const totalTax = tps + tvq
  const total_ttc = subtotal.value + totalTax
  return { tps, tvq, totalTax, total_ttc }
})

const total = computed(() => taxes.value.total_ttc)

const formatCurrency = (amount: number): string => {
  const currency = selectedClient.value?.currency || 'CAD'
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2
  }).format(amount)
}

const formatDate = (date: string): string => {
  try {
    return format(new Date(date), 'd-MMM-yy')
  } catch {
    return 'Date invalide'
  }
}

const fetchTimesheetsForPeriod = async () => {
  if (!form.client_id || !form.year || !form.month) return
  try {
    timesheetsLoading.value = true
    error.value = ''
    const year = parseInt(form.year)
    const month = form.month - 1 // month is 1-based in form, 0-based in Date
    const startDate = startOfMonth(new Date(year, month, 1))
    const endDate = endOfMonth(startDate)

    await timesheetsStore.fetchTimesheets({
      client_id: parseInt(form.client_id),
      date_from: format(startDate, 'yyyy-MM-dd'),
      date_to: format(endDate, 'yyyy-MM-dd'),
      is_billable: true
    })

    timesheets.value = timesheetsStore.timesheets.flatMap(t => 
      (t.entries || []).map(entry => ({
        ...entry,
        hours: Number(entry.hours),
        total: Number(entry.total),
        timesheet_id: Number(t.id), // Convert to number to match TimesheetEntry type
        date: entry.date // Ensure date is included
      }))
    ).filter(entry => 
      entry.timesheet_id && 
      entry.date && 
      !isNaN(entry.hours) && 
      !isNaN(entry.total) && 
      isWithinInterval(new Date(entry.date), {
        start: startDate,
        end: endDate
      })
    )

    if (timesheets.value.length === 0) {
      error.value = 'Aucune feuille de temps facturable trouvée pour cette période'
    }

    generateInvoiceLines()
  } catch (err) {
    error.value = 'Erreur lors du chargement des feuilles de temps'
    console.error('Erreur lors du chargement des timesheets:', err)
    timesheets.value = []
    form.lines = []
  } finally {
    timesheetsLoading.value = false
  }
}

const generateInvoiceLines = () => {
  if (!selectedClient.value || !isInvoiceValid.value) {
    form.lines = []
    return
  }

  form.lines = weeklyTimesheets.value.map(ts => {
    const unitPrice = parseFloat(String(selectedClient.value!.hourly_rate))
    return {
      description: `Services pour la période du ${formatDate(ts.start_date)} au ${formatDate(ts.end_date)}`,
      quantity: Number(ts.total_hours),
      unit_price: unitPrice,
      total: Number(ts.total_amount),
      date_from: ts.start_date,
      date_to: ts.end_date
    }
  })
}

const updateClientPreview = async () => {
  try {
    error.value = ''
    selectedClient.value = form.client_id
      ? clientsStore.clients.find(c => c.id.toString() === form.client_id) || null
      : null

    if (selectedClient.value) {
      const hourlyRate = parseFloat(String(selectedClient.value.hourly_rate))
      if (isNaN(hourlyRate) || hourlyRate <= 0) {
        error.value = 'Le taux horaire du client est manquant ou invalide'
        form.lines = []
        timesheets.value = []
        return
      }
      await fetchTimesheetsForPeriod()
    } else if (form.client_id) {
      error.value = 'Client non trouvé'
      form.lines = []
      timesheets.value = []
    }
  } catch (err) {
    error.value = 'Erreur lors de la récupération des informations du client'
    console.error('Erreur lors de la mise à jour de l\'aperçu du client:', err)
    form.lines = []
    timesheets.value = []
  }
}

const saveInvoice = async () => {
  if (!selectedClient.value || !form.client_id || !isInvoiceValid.value || saving.value) {
    error.value = 'Veuillez sélectionner un client avec un taux horaire valide et des feuilles de temps valides'
    return
  }

  try {
    saving.value = true
    error.value = ''

    const startDate = startOfMonth(new Date(parseInt(form.year), form.month - 1, 1))
    const endDate = endOfMonth(startDate)

    const invoiceData = {
      client_id: parseInt(form.client_id),
      invoice_date: form.invoice_date,
      due_date: form.due_date,
      date_from: format(startDate, 'yyyy-MM-dd'),
      date_to: format(endDate, 'yyyy-MM-dd'),
      status: 'draft' as const,
      lines: form.lines,
      include_taxes: form.include_taxes,
      subtotal: subtotal.value || 0,
      total_ttc: total.value || 0,
    }

    const newInvoice = await invoicesStore.createAutomaticInvoice(invoiceData)
    if (newInvoice) {
      if (timesheets.value.length > 0) {
        await Promise.all(timesheets.value
          .filter((entry): entry is TimesheetEntry & { timesheet_id: number, is_billable: boolean } => 
            !!entry.timesheet_id && entry.is_billable
          )
          .map(async (entry) => {
            await timesheetsStore.updateTimesheetEntry(entry.timesheet_id, {
              ...entry,
              status: 'invoiced',
              is_billable: false
            })
          })
        )
      }
      emit('save', newInvoice)
      toastStore.showToast('Facture automatique créée avec succès !', 'success')
      emit('close')
    }
  } catch (err) {
    error.value = 'Erreur lors de la création de la facture: ' + (err instanceof Error ? err.message : String(err))
    console.error('Erreur lors de l\'enregistrement de la facture:', err)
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
      toastStore.showToast('Client créé avec succès !', 'success')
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
    currency: 'CAD' as const,
    status: 'active' as const
  })
  error.value = ''
}

onMounted(async () => {
  try {
    clientsLoading.value = true
    await clientsStore.fetchClients()
  } catch (err) {
    error.value = 'Erreur lors du chargement des clients'
    console.error('Erreur lors du chargement des clients:', err)
  } finally {
    clientsLoading.value = false
  }
})

watch(() => form.client_id, () => updateClientPreview(), { immediate: true })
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