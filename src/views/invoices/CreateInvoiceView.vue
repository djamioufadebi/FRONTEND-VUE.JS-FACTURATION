<template>
  <div class="max-w-4xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Nouvelle Facture</h1>
      <p class="text-gray-600">Créez une nouvelle facture pour vos clients</p>
    </div>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Invoice Details -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Détails de la facture</h3>
        </div>
        
        <div class="card-body space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label for="invoice_number" class="form-label">Numéro de facture *</label>
              <input
                id="invoice_number"
                v-model="form.invoice_number"
                type="text"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.invoice_number }"
              />
              <p v-if="errors.invoice_number" class="mt-1 text-sm text-red-600">{{ errors.invoice_number }}</p>
            </div>
            
            <div>
              <label for="issue_date" class="form-label">Date d'émission *</label>
              <input
                id="issue_date"
                v-model="form.issue_date"
                type="date"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.issue_date }"
              />
              <p v-if="errors.issue_date" class="mt-1 text-sm text-red-600">{{ errors.issue_date }}</p>
            </div>
            
            <div>
              <label for="due_date" class="form-label">Date d'échéance *</label>
              <input
                id="due_date"
                v-model="form.due_date"
                type="date"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.due_date }"
              />
              <p v-if="errors.due_date" class="mt-1 text-sm text-red-600">{{ errors.due_date }}</p>
            </div>
          </div>
          
          <div>
            <label for="client_id" class="form-label">Client *</label>
            <select
              id="client_id"
              v-model="form.client_id"
              required
              class="form-input"
              :class="{ 'border-red-500': errors.client_id }"
            >
              <option value="">Sélectionner un client</option>
              <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
                {{ client.name }}
              </option>
            </select>
            <p v-if="errors.client_id" class="mt-1 text-sm text-red-600">{{ errors.client_id }}</p>
          </div>
        </div>
      </div>
      
      <!-- Invoice Items -->
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Lignes de facture</h3>
            <button type="button" @click="addItem" class="btn-secondary">
              <PlusIcon class="h-5 w-5 mr-2" />
              Ajouter une ligne
            </button>
          </div>
        </div>
        
        <div class="card-body">
          <div class="space-y-4">
            <div v-for="(item, index) in form.items" :key="index" class="grid grid-cols-12 gap-4 items-start">
              <div class="col-span-5">
                <label class="form-label">Description</label>
                <input
                  v-model="item.description"
                  type="text"
                  class="form-input"
                  placeholder="Description du service/produit"
                />
              </div>
              
              <div class="col-span-2">
                <label class="form-label">Quantité</label>
                <input
                  v-model.number="item.quantity"
                  type="number"
                  min="1"
                  class="form-input"
                  @input="updateItemTotal(index)"
                />
              </div>
              
              <div class="col-span-2">
                <label class="form-label">Prix unitaire</label>
                <input
                  v-model.number="item.unit_price"
                  type="number"
                  min="0"
                  step="0.01"
                  class="form-input"
                  @input="updateItemTotal(index)"
                />
              </div>
              
              <div class="col-span-2">
                <label class="form-label">Total</label>
                <input
                  :value="formatCurrency(item.total)"
                  type="text"
                  class="form-input bg-gray-50"
                  readonly
                />
              </div>
              
              <div class="col-span-1 pt-6">
                <button
                  type="button"
                  @click="removeItem(index)"
                  class="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg"
                >
                  <TrashIcon class="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
          
          <div v-if="form.items.length === 0" class="text-center py-8 text-gray-500">
            Aucune ligne ajoutée. Cliquez sur "Ajouter une ligne" pour commencer.
          </div>
        </div>
      </div>
      
      <!-- Invoice Summary -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Résumé</h3>
        </div>
        
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="notes" class="form-label">Notes</label>
              <textarea
                id="notes"
                v-model="form.notes"
                rows="4"
                class="form-input"
                placeholder="Notes ou conditions particulières..."
              ></textarea>
            </div>
            
            <div class="space-y-3">
              <div class="flex justify-between">
                <span class="text-sm font-medium text-gray-600">Sous-total:</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(subtotal) }}</span>
              </div>
              
              <div class="flex justify-between">
                <span class="text-sm font-medium text-gray-600">TPS ({{ invoiceStore.TPS_RATE }}%):</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(tpsAmount) }}</span>
              </div>
              
              <div class="flex justify-between">
                <span class="text-sm font-medium text-gray-600">TVQ ({{ invoiceStore.TVQ_RATE }}%):</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(tvqAmount) }}</span>
              </div>
              
              <div class="border-t pt-3">
                <div class="flex justify-between">
                  <span class="text-lg font-bold text-gray-900">Total:</span>
                  <span class="text-lg font-bold text-gray-900">{{ formatCurrency(total) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="invoiceStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ invoiceStore.error }}</p>
      </div>
      
      <div class="flex items-center justify-end space-x-4">
        <router-link to="/invoices" class="btn-secondary">
          Annuler
        </router-link>
        <button
          type="submit"
          :disabled="invoiceStore.loading || form.items.length === 0"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': invoiceStore.loading || form.items.length === 0 }"
        >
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
import type { InvoiceItem } from '../../stores/invoices'
import {
  PlusIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'

const router = useRouter()
const route = useRoute()
const invoiceStore = useInvoiceStore()
const clientStore = useClientStore()

const form = reactive({
  invoice_number: `FAC-${Date.now()}`,
  client_id: '',
  issue_date: new Date().toISOString().split('T')[0],
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  notes: '',
  items: [] as InvoiceItem[]
})

const errors = ref<{[key: string]: string}>({})

const subtotal = computed(() => 
  form.items.reduce((sum, item) => sum + item.total, 0)
)

const taxCalculation = computed(() => 
  invoiceStore.calculateTaxes(subtotal.value)
)

const tpsAmount = computed(() => taxCalculation.value.tps)
const tvqAmount = computed(() => taxCalculation.value.tvq)
const taxAmount = computed(() => taxCalculation.value.totalTax)
const total = computed(() => taxCalculation.value.total)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const addItem = () => {
  form.items.push({
    description: '',
    quantity: 1,
    unit_price: 0,
    total: 0
  })
}

const removeItem = (index: number) => {
  form.items.splice(index, 1)
}

const updateItemTotal = (index: number) => {
  const item = form.items[index]
  item.total = item.quantity * item.unit_price
}

const validateForm = () => {
  errors.value = {}
  
  if (!form.invoice_number.trim()) {
    errors.value.invoice_number = 'Le numéro de facture est requis'
  }
  
  if (!form.client_id) {
    errors.value.client_id = 'Veuillez sélectionner un client'
  }
  
  if (!form.issue_date) {
    errors.value.issue_date = 'La date d\'émission est requise'
  }
  
  if (!form.due_date) {
    errors.value.due_date = 'La date d\'échéance est requise'
  }
  
  if (form.items.length === 0) {
    errors.value.items = 'Ajoutez au moins une ligne à la facture'
  }
  
  return Object.keys(errors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  const invoiceData = {
    ...form,
    subtotal: subtotal.value,
    tax_rate: invoiceStore.TOTAL_TAX_RATE,
    tax_amount: taxAmount.value,
    total: total.value,
    status: 'draft' as const
  }
  
  const invoice = await invoiceStore.createInvoice(invoiceData)
  
  if (invoice) {
    router.push('/invoices')
  }
}

onMounted(async () => {
  await clientStore.fetchClients()
  
  // Pre-select client if provided in query params
  const clientId = route.query.client
  if (clientId) {
    form.client_id = clientId as string
  }
  
  // Add initial item
  addItem()
})
</script>