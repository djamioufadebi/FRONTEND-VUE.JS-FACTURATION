<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Détails de la facture</h3>
    </div>
    <div class="card-body space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
        <!-- <div>
          <label for="invoice_date" class="form-label">Date de facturation</label>
          <input
            id="invoice_date"
            v-model="form.invoice_date"
            type="date"
            class="form-input"
            :class="{ 'border-red-500': errors.invoice_date }"
          />
        </div> -->
        <div>
          <label for="invoice_number" class="form-label">Numéro de facture</label>
          <input
            id="invoice_number"
            v-model="form.invoice_number"
            type="text"
            readonly
            class="form-input bg-gray-100 cursor-not-allowed"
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
</template>

<script setup lang="ts">
import { useClientStore } from '../../stores/clients'
import { toRef } from 'vue'

const clientStore = useClientStore()
const props = defineProps<{
  form: {
    invoice_date: any; invoice_number: string; client_id: string; issue_date: string; due_date: string 
}
  errors: { [key: string]: string }
}>()

const emit = defineEmits(['update:form', 'update:errors'])

const form = toRef(props, 'form')
</script>