<!-- <template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Détails de la facture</h3>
    </div>
    <div class="card-body space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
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
          <label for="issue_date" class="form-label">Date de début *</label>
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
          <label for="due_date" class="form-label">Date de fin </label>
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
          @change="updateClientPreview"
        >
          <option value="">Sélectionner un client</option>
          <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
            {{ client.name }}
          </option>
        </select>
        <p v-if="errors.client_id" class="mt-1 text-sm text-red-600">{{ errors.client_id }}</p>
      </div>
      <div v-if="selectedClient" class="bg-gray-50 p-4 rounded-lg">
        <h4 class="text-md font-medium text-gray-900">Aperçu du client</h4>
        <div class="grid grid-cols-2 gap-4 mt-2 text-sm text-gray-600">
          <div><strong>Nom :</strong> {{ selectedClient.name }}</div>
          <div><strong>Taux horaire :</strong> {{ selectedClient.hourly_rate }} {{ selectedClient.currency }}</div>
          <div><strong>Email :</strong> {{ selectedClient.email }}</div>
          <div><strong>Devise :</strong> {{ selectedClient.currency }}</div>
        </div>
      </div>
    </div>
  </div>
</template> -->

<!-- <script setup lang="ts">
import { useClientStore } from '../../stores/clients'
import { toRef, ref, watch } from 'vue'


interface Client {
  id: number
  name: string
  hourly_rate: number | undefined
  currency: string | undefined
  email: string | undefined
  phone?: string
  address?: string
  user_id?: number
  user?: {
    id: number
    first_name: string
    last_name: string
    email: string
    permissions: string[]
  }

}

const clientStore = useClientStore()
const props = defineProps<{
  form: {
    invoice_number: string
    client_id: string
    issue_date: string
    due_date: string
  }
  errors: { [key: string]: string }
}>()

const emit = defineEmits(['update:form', 'update:errors'])
const form = toRef(props, 'form')


const selectedClient = ref<Client | null>(null)


const updateClientPreview = () => {
  if (form.value.client_id) {
    const client = clientStore.clients.find(c => c.id === parseInt(form.value.client_id))
    selectedClient.value = client
      ? {
          id: client.id,
          name: client.name || '',
          hourly_rate: client.hourly_rate || 0,
          currency: client.currency || 'USD',
          email: client.email || ''
        }
      : null
  } else {
    selectedClient.value = null
  }
}

watch(() => form.value.client_id, updateClientPreview, { immediate: true })
</script> -->
<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Détails de la facture</h3>
    </div>
    <div class="card-body space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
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
          <label for="issue_date" class="form-label">Date de début *</label>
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
          <label for="due_date" class="form-label">Date de fin *</label>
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
          @change="updateClientPreview"
        >
          <option value="">Sélectionner un client</option>
          <option v-for="client in clientStore.clients" :key="client.id" :value="client.id">
            {{ client.name }}
          </option>
        </select>
        <p v-if="errors.client_id" class="mt-1 text-sm text-red-600">{{ errors.client_id }}</p>
      </div>
      <div v-if="selectedClient" class="bg-gray-50 p-4 rounded-lg">
        <h4 class="text-md font-medium text-gray-900">Aperçu du client</h4>
        <div class="grid grid-cols-2 gap-4 mt-2 text-sm text-gray-600">
          <div><strong>Nom :</strong> {{ selectedClient.name }}</div>
          <div><strong>Taux horaire :</strong> {{ selectedClient.hourly_rate }} {{ selectedClient.currency }}</div>
          <div><strong>Email :</strong> {{ selectedClient.email }}</div>
          <div><strong>Devise :</strong> {{ selectedClient.currency }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useClientStore } from '../../stores/clients'
import { toRef, ref, watch } from 'vue'

interface Client {
  id: number
  name: string
  hourly_rate: number | undefined
  currency: string | undefined
  email: string | undefined
  phone?: string
  address?: string
  user_id?: number
  user?: {
    id: number
    first_name: string
    last_name: string
    email: string
    permissions: string[]
  }
}

const clientStore = useClientStore()
const props = defineProps<{
  form: {
    invoice_number: string
    client_id: string
    issue_date: string
    due_date: string
  }
  errors: { [key: string]: string }
}>()
const emit = defineEmits(['update:form', 'update:errors'])
const form = toRef(props, 'form')
const selectedClient = ref<Client | null>(null)

const updateClientPreview = () => {
  if (form.value.client_id) {
    const client = clientStore.clients.find(c => c.id === parseInt(form.value.client_id))
    selectedClient.value = client
      ? {
          id: client.id,
          name: client.name || '',
          hourly_rate: client.hourly_rate || 0,
          currency: client.currency || 'USD',
          email: client.email || ''
        }
      : null
  } else {
    selectedClient.value = null
  }
}

watch(() => form.value.client_id, updateClientPreview, { immediate: true })
</script>
