<template>
  <div v-if="show" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('close')"></div>
      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Facture rapide</h3>
              <form @submit.prevent="$emit('create', quickInvoiceForm)" class="space-y-4">
                <div>
                  <label class="form-label">Client *</label>
                  <select v-model="quickInvoiceForm.client_id" required class="form-input">
                    <option value="">Sélectionner un client</option>
                    <option v-for="client in clients" :key="client.id" :value="client.id">
                      {{ client.name }}
                    </option>
                  </select>
                </div>
                <div>
                  <label class="form-label">Montant *</label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <input
                      v-model.number="quickInvoiceForm.amount"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      class="pl-8 form-input"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label class="form-label">Description *</label>
                  <textarea
                    v-model="quickInvoiceForm.description"
                    required
                    rows="3"
                    class="form-input"
                    placeholder="Description des services..."
                  ></textarea>
                </div>
                <div>
                  <label class="form-label">Date d'échéance *</label>
                  <input
                    v-model="quickInvoiceForm.due_date"
                    type="date"
                    required
                    class="form-input"
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            type="button"
            @click="$emit('create', quickInvoiceForm)"
            :disabled="loading"
            class="btn-primary mr-3"
          >
            <span v-if="loading">Création...</span>
            <span v-else>Créer la facture</span>
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="btn-secondary"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, defineProps, defineEmits } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'

const props = defineProps<{
  show: boolean
  clients: any[]
  loading: boolean
}>()
const emit = defineEmits(['create', 'close'])

const timesheetStore = useTimesheetStore()

const quickInvoiceForm = reactive({
  client_id: '',
  amount: 0,
  description: '',
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
})
</script>