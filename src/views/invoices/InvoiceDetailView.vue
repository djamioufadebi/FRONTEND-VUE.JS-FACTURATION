<template>
  <div v-if="invoiceStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>
  
  <div v-else-if="invoice" class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Facture {{ invoice.invoice_number }}</h1>
        <p class="text-gray-600">{{ invoice.client?.name }}</p>
      </div>
      <div class="flex items-center space-x-4">
        <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
              :class="getStatusClass(invoice.status)">
          {{ getStatusLabel(invoice.status) }}
        </span>
        <button @click="downloadPDF" class="btn-secondary">
          <ArrowDownTrayIcon class="h-5 w-5 mr-2" />
          Télécharger PDF
        </button>
        <button @click="showEmailModal = true" class="btn-primary">
          <EnvelopeIcon class="h-5 w-5 mr-2" />
          Envoyer par email
        </button>
      </div>
    </div>
    
    <!-- Invoice Preview -->
    <div class="card">
      <div class="card-body">
        <div class="bg-white p-8 border rounded-lg">
          <!-- Invoice Header -->
          <div class="flex justify-between items-start mb-8">
            <div>
              <h2 class="text-3xl font-bold text-primary-600">PL</h2>
              <p class="text-gray-600">Plateforme de facturation</p>
            </div>
            <div class="text-right">
              <h3 class="text-2xl font-bold text-gray-900">FACTURE</h3>
              <p class="text-gray-600">{{ invoice.invoice_number }}</p>
            </div>
          </div>
          
          <!-- Client & Dates -->
          <div class="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h4 class="font-semibold text-gray-900 mb-2">Facturé à:</h4>
              <div class="text-gray-700">
                <p class="font-medium">{{ invoice.client?.name }}</p>
                <p>{{ invoice.client?.email }}</p>
              </div>
            </div>
            <div class="text-right">
              <div class="space-y-1">
                <div class="flex justify-between">
                  <span class="text-gray-600">Date d'émission:</span>
                  <span class="text-gray-900">{{ formatDate(invoice.issue_date) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Date d'échéance:</span>
                  <span class="text-gray-900">{{ formatDate(invoice.due_date) }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Items Table -->
          <div class="mb-8">
            <table class="w-full">
              <thead>
                <tr class="border-b-2 border-gray-200">
                  <th class="text-left py-2 font-semibold text-gray-900">Description</th>
                  <th class="text-center py-2 font-semibold text-gray-900">Quantité</th>
                  <th class="text-right py-2 font-semibold text-gray-900">Prix unitaire</th>
                  <th class="text-right py-2 font-semibold text-gray-900">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in invoice.items" :key="item.id" class="border-b border-gray-100">
                  <td class="py-3 text-gray-900">{{ item.description }}</td>
                  <td class="py-3 text-center text-gray-900">{{ item.quantity }}</td>
                  <td class="py-3 text-right text-gray-900">{{ formatCurrency(item.unit_price) }}</td>
                  <td class="py-3 text-right text-gray-900">{{ formatCurrency(item.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- Totals -->
          <div class="flex justify-end">
            <div class="w-64 space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-600">Sous-total:</span>
                <span class="text-gray-900">{{ formatCurrency(invoice.subtotal) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">TPS ({{ invoiceStore.TPS_RATE }}%):</span>
                <span class="text-gray-900">{{ formatCurrency(tpsAmount) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">TVQ ({{ invoiceStore.TVQ_RATE }}%):</span>
                <span class="text-gray-900">{{ formatCurrency(tvqAmount) }}</span>
              </div>
              <div class="border-t pt-2">
                <div class="flex justify-between font-bold text-lg">
                  <span class="text-gray-900">Total:</span>
                  <span class="text-gray-900">{{ formatCurrency(invoice.total) }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Notes -->
          <div v-if="invoice.notes" class="mt-8 pt-8 border-t">
            <h4 class="font-semibold text-gray-900 mb-2">Notes:</h4>
            <p class="text-gray-700">{{ invoice.notes }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Actions -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Actions</h3>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            v-if="invoice.status === 'draft'"
            @click="markAsSent"
            class="btn-primary"
          >
            Marquer comme envoyée
          </button>
          
          <button
            v-if="invoice.status === 'sent'"
            @click="markAsPaid"
            class="btn-success"
          >
            Marquer comme payée
          </button>
          
          <router-link
            :to="`/invoices/${invoice.id}/edit`"
            class="btn-secondary text-center"
          >
            Modifier la facture
          </router-link>
        </div>
      </div>
    </div>

    <!-- Email Modal -->
    <div v-if="showEmailModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showEmailModal = false"></div>
        
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Envoyer la facture par email
                </h3>
                
                <div class="space-y-4">
                  <div>
                    <label class="form-label">Destinataires (séparés par des virgules)</label>
                    <textarea
                      v-model="emailRecipients"
                      rows="3"
                      class="form-input"
                      :placeholder="invoice.client?.email || 'email@example.com'"
                    ></textarea>
                  </div>
                  
                  <div>
                    <label class="form-label">Message personnalisé</label>
                    <textarea
                      v-model="emailMessage"
                      rows="4"
                      class="form-input"
                      placeholder="Message optionnel à inclure avec la facture..."
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              @click="sendEmail"
              :disabled="invoiceStore.loading"
              class="btn-primary mr-3"
            >
              <span v-if="invoiceStore.loading">Envoi...</span>
              <span v-else>Envoyer</span>
            </button>
            <button
              type="button"
              @click="showEmailModal = false"
              class="btn-secondary"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <div v-else class="text-center py-8">
    <p class="text-gray-500">Facture introuvable</p>
    <router-link to="/invoices" class="mt-4 btn-primary">
      Retour aux factures
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInvoiceStore } from '../../stores/invoices'
import {
  ArrowDownTrayIcon,
  EnvelopeIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const invoiceStore = useInvoiceStore()

const showEmailModal = ref(false)
const emailRecipients = ref('')
const emailMessage = ref('')

const invoice = computed(() => invoiceStore.currentInvoice)

const tpsAmount = computed(() => {
  if (!invoice.value) return 0
  return invoice.value.subtotal * (invoiceStore.TPS_RATE / 100)
})

const tvqAmount = computed(() => {
  if (!invoice.value) return 0
  return invoice.value.subtotal * (invoiceStore.TVQ_RATE / 100)
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    sent: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return classes[status as keyof typeof classes] || classes.draft
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    overdue: 'Échue'
  }
  return labels[status as keyof typeof labels] || status
}

const downloadPDF = async () => {
  if (!invoice.value) return
  
  const pdfBlob = await invoiceStore.generatePDF(invoice.value.id)
  if (pdfBlob) {
    const url = window.URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoice.value.invoice_number}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  }
}

const sendEmail = async () => {
  if (!invoice.value) return
  
  const recipients = emailRecipients.value.split(',').map(email => email.trim()).filter(email => email)
  
  if (recipients.length === 0 && invoice.value.client?.email) {
    recipients.push(invoice.value.client.email)
  }
  
  if (recipients.length === 0) {
    alert('Veuillez saisir au moins un destinataire')
    return
  }
  
  const result = await invoiceStore.sendInvoiceByEmail(
    invoice.value.id, 
    recipients, 
    emailMessage.value || undefined
  )
  
  if (result) {
    showEmailModal.value = false
    emailRecipients.value = ''
    emailMessage.value = ''
    alert('Facture envoyée avec succès!')
  }
}

const markAsSent = async () => {
  if (!invoice.value) return
  
  await invoiceStore.updateInvoice(invoice.value.id, { status: 'sent' })
}

const markAsPaid = async () => {
  if (!invoice.value) return
  
  await invoiceStore.updateInvoice(invoice.value.id, { status: 'paid' })
}

onMounted(async () => {
  const invoiceId = parseInt(route.params.id as string)
  const invoiceData = await invoiceStore.fetchInvoice(invoiceId)
  
  if (invoiceData && invoiceData.client?.email) {
    emailRecipients.value = invoiceData.client.email
  }
})
</script>