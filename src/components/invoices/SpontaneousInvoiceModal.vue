<template>
  <div class="fixed inset-0 z-50 overflow-y-auto" :show="true">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('close')"></div>
      <div class="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
        <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4">
          <h3 class="text-xl leading-6 font-semibold">Facture rapide</h3>
        </div>
        <div class="bg-white px-6 py-6">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <form @submit.prevent="handleSubmit" class="space-y-6">
                <!-- Sélection du client ou ajout d'un nouveau client -->
                <div>
                  <!-- <label class="block text-sm font-bold text-gray-700 mb-2">Client *</label> -->
                  <div class="flex items-center space-x-4">
                    <div class="relative w-full">
                      <select
                        v-model="invoiceForm.client_id"
                        required
                        class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent" aria-placeholder="Sélectionner un client">
                        <option value="">Sélectionner un client</option>
                        <option
                          v-for="client in props.clients"
                          :key="client.id"
                          :value="client.id"
                        >
                          {{ client.name }}
                        </option>
                      </select>
                    </div>
                    <button
                      type="button"
                      @click="showAddClientForm = true"
                      class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none transition-colors"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>
                <!-- Formulaire d'ajout de client (modale imbriquée) -->
                <div v-if="showAddClientForm" class="mt-6 p-4 bg-gray-50 rounded-md border border-gray-200">
                  <h4 class="text-md font-medium text-gray-900 mb-3">nouveau client</h4>
                  <div class="grid grid-cols-2 gap-4">
                    <input
                      v-model="newClient.name"
                      type="text"
                      required
                      placeholder="Nom du client"
                      class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      v-model="newClient.email"
                      type="email"
                      placeholder="Email"
                      class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div class="flex justify-end space-x-3 mt-2">
                    <button
                      type="button"
                      @click="showAddClientForm = false"
                      class="px-2 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      @click="addClient"
                      class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Enregistrer
                    </button>
                  </div>
                </div>
                <!-- Lignes de la facture -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Lignes de facture</label>
                  <div v-for="(line, index) in invoiceForm.lines" :key="index" class="flex items-center space-x-4 mb-4">
                    <button
                      type="button" v-if="invoiceForm.lines.length > 1"
                      @click="removeLine(index)"
                      class="p-1 bg-red-600 text-white rounded-full hover:bg-red-700 focus:outline-none"
                    >
                      <i class="fas fa-trash" style="font-size: 12px;"></i>
                    </button>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                      v-model="line.description"
                      required
                      placeholder="Description"
                      rows="1"
                      class="flex-1 p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                    ></textarea>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">Quantité</label>
                      <input
                      v-model.number="line.quantity"
                      type="number"
                      min="1"
                      required
                      placeholder="Quantité"
                      class="w-24 p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                      @input="calculateLineTotal(index)"
                    />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">Prix unitaire</label>
                      <input
                      v-model.number="line.unit_price"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      placeholder="Prix unitaire"
                      class="w-32 p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                      @input="calculateLineTotal(index)"
                    />
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">Total</label>
                      <input
                      v-model.number="line.total"
                      type="number"
                      min="0"
                      step="0.01"
                      readonly
                      class="w-32 p-2.5 border border-gray-200 bg-gray-100 rounded-md shadow-sm"
                    />
                  </div>
                  </div>
                  <button
                    type="button"
                    @click="addLine"
                    class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Ajouter une ligne
                  </button>
                </div>
                <!-- Date d'émission -->
                <div class="flex justify-between items-center space-x-4">
                  <div class="flex-1">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Date d'émission *</label>
                    <input
                      v-model="invoiceForm.invoice_date"
                      type="date"
                      required
                      class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <!-- Date d'échéance -->
                  <div class="flex-1">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Date d'échéance *</label>
                    <input
                      v-model="invoiceForm.due_date"
                      type="date"
                      required
                      class="w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <!-- Détails des prix -->
                <div>
                  <div class="space-y-3">
                    <div class="flex justify-between">
                      <span class="text-sm font-medium text-gray-600">Sous-total:</span>
                      <span class="text-sm font-medium text-gray-900">{{ subtotal.toFixed(2) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-sm font-medium text-gray-600">TPS ({{ invoiceStore.TPS_RATE }}%):</span>
                      <span class="text-sm font-medium text-gray-900">{{ tpsAmount.toFixed(2) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-sm font-medium text-gray-600">TVQ ({{ invoiceStore.TVQ_RATE }}%):</span>
                      <span class="text-sm font-medium text-gray-900">{{ tvqAmount.toFixed(2) }}</span>
                    </div>
                    <div class="border-t pt-3">
                      <div class="flex justify-between">
                        <span class="text-lg font-bold text-gray-900">Total:</span>
                        <span class="text-lg font-bold text-gray-900">{{ total.toFixed(2) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-6 py-4 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            type="submit"
            @click.prevent="handleSubmit"
            :disabled="loading"
            class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none transition-colors"
          >
            <span v-if="loading">Création...</span>
            <span v-else>Créer la facture</span>
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 mt-2 sm:mt-0 sm:ml-3 me-3"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, reactive, computed, watch } from 'vue'
import { useInvoiceStore } from '../../stores/invoices'

const props = defineProps<{
  show: boolean
  clients: any[]
  loading: boolean
}>()

const emit = defineEmits(['create', 'close', 'addClient'])

const showAddClientForm = ref(false)
/* const showAllClients = ref(false) */
const newClient = reactive({ name: '', email: '', spontaneous: true })

const invoiceStore = useInvoiceStore()

const invoiceForm = reactive({
  client_id: '',
  invoice_date: new Date().toISOString().split('T')[0],
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  lines: [{ description: '', quantity: 1, unit_price: 0, total: 0 }] as { description: string; quantity: number; unit_price: number; total: number }[],
  total: 0
})

/* const filteredClients = computed(() => {
  return showAllClients.value ? props.clients : props.clients.filter(client => client.spontaneous === true)
})

const updateClientFilter = () => {
  showAllClients.value = !showAllClients.value
}
*/

const calculateLineTotal = (index: number) => {
  const line = invoiceForm.lines[index]
  line.total = line.quantity * line.unit_price || 0
  calculateTotal()
}

const calculateTotal = () => {
  invoiceForm.total = invoiceForm.lines.reduce((sum, line) => sum + (line.total || 0), 0)
}

const subtotal = computed(() => {
  return invoiceForm.lines.reduce((sum, line) => sum + (line.total || 0), 0)
})

const tpsAmount = computed(() => {
  return subtotal.value * (invoiceStore.TPS_RATE / 100)
})

const tvqAmount = computed(() => {
  return subtotal.value * (invoiceStore.TVQ_RATE / 100)
})

const total = computed(() => {
  return subtotal.value + tpsAmount.value + tvqAmount.value
})

const addLine = () => {
  invoiceForm.lines.push({ description: '', quantity: 1, unit_price: 0, total: 0 })
}

const removeLine = (index: number) => {
  if (invoiceForm.lines.length > 1) {
    invoiceForm.lines.splice(index, 1)
    calculateTotal()
  }
}

const addClient = () => {
  if (newClient.name) {
    emit('addClient', { ...newClient })
    newClient.name = ''
    newClient.email = ''
    showAddClientForm.value = false
  }
}

const handleSubmit = () => {
  if (invoiceForm.client_id && invoiceForm.lines.every(line => line.description && line.quantity > 0 && line.unit_price >= 0)) {
    emit('create', { ...invoiceForm, total: total.value })
  }
}

watch(() => invoiceForm.lines, calculateTotal, { deep: true })
</script>

<style scoped>
.form-label {
  @apply block text-sm font-medium text-gray-700 mb-1;
}
.form-input {
  @apply w-full p-2.5 border border-gray-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent;
}
.btn-primary {
  @apply px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none;
}
.btn-secondary {
  @apply px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400;
}
</style>