<!-- <template>
  <div class="max-w-4xl mx-auto">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Modifier la Facture</h1>
      <p class="text-gray-600">Modifiez les détails de cette facture</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <InvoiceDetails v-model:form="form" v-model:errors="errors" :clients="clientStore.clients" />
      <InvoiceItems v-model:form="form" v-model:errors="errors" @update-total="updateTotals" />
      <InvoiceSummary v-model:form="form" :subtotal="subtotal" :tax-amount="taxAmount" :total="total" />

      <div v-if="invoiceStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ invoiceStore.error }}</p>
      </div>

      <div class="flex items-center justify-end space-x-4">
        <router-link :to="`/invoices/${invoiceId}/show`" class="btn-secondary">Annuler</router-link>
        <button
          type="submit"
          :disabled="invoiceStore.loading || form.items.length === 0"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': invoiceStore.loading || form.items.length === 0 }"
        >
          <span v-if="invoiceStore.loading">Mise à jour...</span>
          <span v-else>Mettre à jour</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInvoiceStore } from '../../stores/invoices'
import InvoiceDetails from '../../components/invoices/InvoiceDetails.vue'
import InvoiceItems from '../../components/invoices/InvoiceItems.vue'
import InvoiceSummary from '../../components/invoices/InvoiceSummary.vue'
import type { InvoiceItem } from '../../stores/invoices'
import { useClientStore } from '../../stores/clients'
import { useToastStore } from '../../stores/toast';

const route = useRoute()
const router = useRouter()
const invoiceStore = useInvoiceStore()
const clientStore = useClientStore()
const toastStore = useToastStore();

const invoiceId = parseInt(route.params.id as string)
const form = reactive({
  invoice_number: '',
  client_id: '',
  issue_date: '',
  due_date: '',
  notes: '',
  items: [] as InvoiceItem[],
  status: 'draft' as 'draft' | 'sent' | 'paid' | 'overdue',
})

const errors = ref<{ [key: string]: string }>({})

const subtotal = computed(() => form.items.reduce((sum, item) => sum + item.total, 0))
const taxAmount = computed(() => invoiceStore.calculateTaxes(subtotal.value).totalTax)
const total = computed(() => subtotal.value + taxAmount.value)

const updateTotals = () => {
  form.items.forEach((item) => {
    item.total = item.quantity * item.unit_price
  })
}

const validateForm = () => {
  errors.value = {}
  if (!form.invoice_number.trim()) errors.value.invoice_number = 'Le numéro de facture est requis'
  if (!form.client_id) errors.value.client_id = 'Veuillez sélectionner un client'
  if (!form.issue_date) errors.value.issue_date = 'La date d\'émission est requise'
  if (!form.due_date) errors.value.due_date = 'La date d\'échéance est requise'
  if (new Date(form.due_date) < new Date(form.issue_date))
    errors.value.due_date = 'La date d\'échéance doit être postérieure à la date d\'émission'
  if (form.items.length === 0) errors.value.items = 'Ajoutez au moins une ligne à la facture'
  form.items.forEach((item, index) => {
    if (!item.description.trim()) errors.value[`items[${index}].description`] = 'La description est requise'
    if (item.quantity <= 0) errors.value[`items[${index}].quantity`] = 'La quantité doit être supérieure à 0'
    if (item.unit_price <= 0) errors.value[`items[${index}].unit_price`] = 'Le prix unitaire doit être supérieur à 0'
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
    status: form.status,
    lines: form.items.map(item => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.quantity * item.unit_price,
    })),
    subtotal: subtotal.value,
    tax_amount: taxAmount.value,
    total: total.value,
  }
  const invoice = await invoiceStore.updateInvoice(invoiceId, invoiceData)
  if (invoice) {
    toastStore.showToast("facture mise à jour", 'success')
    router.push(`/invoices/${invoiceId}/show`)
  } else if (invoiceStore.error) {
  }
}

onMounted(async () => {
  await clientStore.fetchClients()
  const invoice = await invoiceStore.fetchInvoice(invoiceId)
  if (invoice) {
    form.invoice_number = invoice.invoice_number
    form.client_id = invoice.client_id.toString()
    form.issue_date = invoice.issue_date
    form.due_date = invoice.due_date
    form.notes = invoice.notes || ''
    form.status = invoice.status
    form.items = invoice.lines.map(line => ({
      id: line.id,
      description: line.description,
      quantity: line.quantity,
      unit_price: line.unit_price,
      total: line.quantity * line.unit_price,
    }))
  } else {
    router.push('/invoices')
  }
})
</script> -->

<template>
  <div class="max-w-4xl mx-auto">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Modifier la Facture</h1>
      <p class="text-gray-600">Modifiez les détails de cette facture</p>
    </div>
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <InvoiceDetails v-model:form="form" v-model:errors="errors" :clients="clientStore.clients" />
      <InvoiceItems v-model:form="form" v-model:errors="errors" @update-total="updateTotals" />
      <InvoiceSummary v-model:form="form" :subtotal="subtotal" :tax-amount="taxAmount" :total="total" />
      <div v-if="invoiceStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ invoiceStore.error }}</p>
      </div>
      <div class="flex items-center justify-end space-x-4">
        <router-link :to="`/invoices/${invoiceId}/show`" class="btn-secondary">Annuler</router-link>
        <button
          type="submit"
          :disabled="invoiceStore.loading || form.items.length === 0"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': invoiceStore.loading || form.items.length === 0 }"
        >
          <span v-if="invoiceStore.loading">Mise à jour...</span>
          <span v-else>Mettre à jour</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInvoiceStore } from '../../stores/invoices'
import InvoiceDetails from '../../components/invoices/InvoiceDetails.vue'
import InvoiceItems from '../../components/invoices/InvoiceItems.vue'
import InvoiceSummary from '../../components/invoices/InvoiceSummary.vue'
import { useClientStore } from '../../stores/clients'
import { useToastStore } from '../../stores/toast'

const route = useRoute()
const router = useRouter()
const invoiceStore = useInvoiceStore()
const clientStore = useClientStore()
const toastStore = useToastStore()
const invoiceId = parseInt(route.params.id as string)

const form = reactive({
  invoice_number: '',
  client_id: '',
  issue_date: '',
  due_date: '',
  notes: '',
  items: [] as { client_name: string; hours: number; unit_price: number; total: number; description?: string }[],
  status: 'draft' as 'draft' | 'sent' | 'paid' | 'overdue',
})

const errors = ref<{ [key: string]: string }>({})
const subtotal = computed(() => form.items.reduce((sum, item) => sum + item.total, 0))
const taxAmount = computed(() => invoiceStore.calculateTaxes(subtotal.value).totalTax)
const total = computed(() => subtotal.value + taxAmount.value)

const updateTotals = () => {
  form.items.forEach((item) => {
    item.total = item.hours * item.unit_price
  })
}

const validateForm = () => {
  errors.value = {}
  if (!form.invoice_number.trim()) errors.value.invoice_number = 'Le numéro de facture est requis'
  if (!form.client_id) errors.value.client_id = 'Veuillez sélectionner un client'
  if (!form.issue_date) errors.value.issue_date = 'La date d\'émission est requise'
  if (!form.due_date) errors.value.due_date = 'La date d\'échéance est requise'
  if (new Date(form.due_date) < new Date(form.issue_date))
    errors.value.due_date = 'La date d\'échéance doit être postérieure à la date d\'émission'
  if (form.items.length === 0) errors.value.items = 'Ajoutez au moins une ligne à la facture'
  form.items.forEach((item, index) => {
    if (!item.description?.trim()) errors.value[`items[${index}].description`] = 'La description est requise'
    if (item.hours <= 0) errors.value[`items[${index}].hours`] = 'Les heures doivent être supérieures à 0'
    if (item.unit_price <= 0) errors.value[`items[${index}].unit_price`] = 'Le taux horaire doit être supérieur à 0'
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
    status: form.status,
    lines: form.items.map(item => ({
      description: item.description || '',
      quantity: item.hours, // Mapper hours vers quantity
      unit_price: item.unit_price,
      total: item.total,
    })),
    subtotal: subtotal.value,
    tax_amount: taxAmount.value,
    total: total.value,
  }
  const invoice = await invoiceStore.updateInvoice(invoiceId, invoiceData)
  if (invoice) {
    toastStore.showToast("Facture mise à jour", 'success')
    router.push(`/invoices/${invoiceId}/show`)
  } else if (invoiceStore.error) {
    // Gérer l'erreur si nécessaire
  }
}

onMounted(async () => {
  await clientStore.fetchClients()
  const invoice = await invoiceStore.fetchInvoice(invoiceId)
  if (invoice) {
    form.invoice_number = invoice.invoice_number
    form.client_id = invoice.client_id.toString()
    form.issue_date = invoice.issue_date
    form.due_date = invoice.due_date
    form.notes = invoice.notes || ''
    form.status = invoice.status
    form.items = invoice.lines.map(line => ({
      client_name: invoice.client?.name || '',
      hours: line.quantity,
      unit_price: line.unit_price,
      total: line.quantity * line.unit_price,
      description: line.description,
    }))
  } else {
    router.push('/invoices')
  }
})
</script>
