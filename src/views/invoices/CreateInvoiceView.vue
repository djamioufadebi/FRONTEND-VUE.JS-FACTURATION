<template>
  <div class="max-w-4xl mx-auto">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Nouvelle Facture</h1>
      <p class="text-gray-600">Créez une nouvelle facture pour vos clients</p>
    </div>
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <InvoiceDetails v-model:form="form" v-model:errors="errors" />
      <InvoiceItems v-model:form="form" v-model:errors="errors" @update-total="updateTotals" />
      <InvoiceSummary v-model:form="form" :subtotal="subtotal" :tax-amount="taxAmount" :total="total" />
      <div v-if="invoiceStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ invoiceStore.error }}</p>
      </div>
      <div class="flex items-center justify-end space-x-4">
        <router-link :to="{name: 'Invoices'}" class="btn-secondary">Annuler</router-link>
        <button
          type="submit"
          :disabled="invoiceStore.loading || form.items.length === 0"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': invoiceStore.loading || form.items.length === 0 }">
          <span v-if="invoiceStore.loading">Création...</span>
          <span v-else>Créer la facture</span>
        </button>
      </div>
    </form>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useInvoiceStore } from '../../stores/invoices'
import { useClientStore } from '../../stores/clients'
import InvoiceDetails from '../../components/invoices/InvoiceDetails.vue'
import InvoiceItems from '../../components/invoices/InvoiceItems.vue'
import InvoiceSummary from '../../components/invoices/InvoiceSummary.vue'
import { useToastStore } from '../../stores/toast'

const router = useRouter()
const route = useRoute()
const invoiceStore = useInvoiceStore()
const clientStore = useClientStore()
const toastStore = useToastStore()

const form = reactive({
  invoice_number: `INV-${Date.now()}`,
  client_id: '',
  issue_date: new Date().toISOString().split('T')[0],
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  notes: '',
  items: [] as { client_name: string; hours: number; unit_price: number; total: number; description?: string }[],
})

const errors = ref<{ [key: string]: string }>({})
const subtotal = computed(() => form.items.reduce((sum, item) => sum + item.total, 0))
const taxAmount = computed(() => invoiceStore.calculateTaxes(subtotal.value).totalTax)
const total = computed(() => subtotal.value + taxAmount.value)

const updateTotals = () => {
  form.items.forEach((item, index) => {
    const client = clientStore.clients.find(c => c.id === parseInt(form.client_id))
    item.unit_price = client?.hourly_rate || 0
    item.total = item.hours * item.unit_price
  })
}

const validateForm = () => {
  errors.value = {}
  if (!form.client_id) errors.value.client_id = 'Veuillez sélectionner un client'
  if (!form.issue_date) errors.value.issue_date = 'La date de début est requise'
  if (!form.due_date) errors.value.due_date = 'La date de fin est requise'
  if (new Date(form.due_date) < new Date(form.issue_date))
    errors.value.due_date = 'La date d\'échéance doit être postérieure à la date d\'émission'
  if (form.items.length === 0) errors.value.items = 'Ajoutez au moins une ligne à la facture'
  form.items.forEach((item, index) => {
    if (item.hours <= 0) errors.value[`items[${index}].hours`] = 'Les heures doivent être supérieures à 0'
  })
  return Object.keys(errors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return
  const invoiceData = {
    invoice_number: form.invoice_number,
    client_id: parseInt(form.client_id),
    issue_date: form.issue_date,
    due_date: form.due_date,
    notes: form.notes,
    lines: form.items.map(item => ({
      quantity: item.hours, // Mapper hours à quantity
      unit_price: item.unit_price,
      total: item.total,
      description: item.description || '',
      // Supprimer client_name si non requis par InvoiceItem
    })),
  }
  const invoice = await invoiceStore.createInvoice(invoiceData)
  toastStore.showToast("Facture créée avec succès", 'success')
  if (invoice) router.push('/invoices')
}

onMounted(async () => {
  await clientStore.fetchClients()
  const clientId = route.query.client
  if (clientId) form.client_id = clientId as string
  addItem()
})

const addItem = () => {
  const client = clientStore.clients.find(c => c.id === parseInt(form.client_id))
  form.items.push({
    client_name: client?.name || '',
    hours: 1,
    unit_price: client?.hourly_rate || 0,
    total: 0,
    description: '',
  })
  updateTotals()
}
</script>