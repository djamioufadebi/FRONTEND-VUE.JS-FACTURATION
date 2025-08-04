<!-- <template>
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
            <label class="form-label">Client</label>
            <input
              v-model="item.client_name"
              type="text"
              class="form-input bg-gray-100 cursor-not-allowed"
              readonly
            />
          </div>
          <div class="col-span-2">
            <label class="form-label">Heures *</label>
            <input
              v-model.number="item.hours"
              type="number"
              min="1"
              class="form-input"
              @input="updateItemTotal(index)"
              :class="{ 'border-red-500': errors[`items[${index}].hours`] }"
            />
            <p v-if="errors[`items[${index}].hours`]" class="mt-1 text-sm text-red-600">{{ errors[`items[${index}].hours`] }}</p>
          </div>
          <div class="col-span-2">
            <label class="form-label">Taux horaire</label>
            <input
              v-model.number="item.unit_price"
              type="number"
              min="0"
              step="0.01"
              class="form-input bg-gray-100 cursor-not-allowed"
              readonly
            />
          </div>
          <div class="col-span-2">
            <label class="form-label">Total</label>
            <input
              :value="item.total"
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
          <div class="col-span-12 mt-2">
            <label class="form-label">Description</label>
            <input
              v-model="item.description"
              type="text"
              class="form-input"
              placeholder="Description optionnelle"
            />
          </div>
        </div>
      </div>
      <div v-if="form.items.length === 0" class="text-center py-8 text-gray-500">
        Aucune ligne ajoutée. Cliquez sur "Ajouter une ligne" pour commencer.
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { toRef } from 'vue'
import { PlusIcon } from '@heroicons/vue/24/outline'
import { TrashIcon } from '@heroicons/vue/24/outline'
import { useClientStore } from '../../stores/clients'

const clientStore = useClientStore()
const props = defineProps<{
  form: { client_id: string; items: { client_name: string; hours: number; unit_price: number; total: number; description?: string }[] }
  errors: { [key: string]: string }
}>()
const emit = defineEmits(['update:form', 'update:errors', 'update-total'])
const form = toRef(props, 'form')

const addItem = () => {
  const client = clientStore.clients.find(c => c.id === parseInt(form.value.client_id))
  form.value.items.push({
    client_name: client?.name || '',
    hours: 1,
    unit_price: client?.hourly_rate || 0,
    total: 0,
    description: '',
  })
  emit('update-total')
}

const removeItem = (index: number) => {
  form.value.items.splice(index, 1)
  emit('update-total')
}

const updateItemTotal = (index: number) => {
  const item = form.value.items[index]
  const client = clientStore.clients.find(c => c.id === parseInt(form.value.client_id))
  item.unit_price = client?.hourly_rate || 0
  item.total = item.hours * item.unit_price
  emit('update-total')
}
</script> -->

<template>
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
            <label class="form-label">Client</label>
            <input
              v-model="item.client_name"
              type="text"
              class="form-input bg-gray-100 cursor-not-allowed"
              readonly
            />
          </div>
          <div class="col-span-2">
            <label class="form-label">Quantité (Heures) *</label>
            <input
              v-model.number="item.hours"
              type="number"
              min="1"
              class="form-input"
              @input="updateItemTotal(index)"
              :class="{ 'border-red-500': errors[`items[${index}].hours`] }"
            />
            <p v-if="errors[`items[${index}].hours`]" class="mt-1 text-sm text-red-600">{{ errors[`items[${index}].hours`] }}</p>
          </div>
          <div class="col-span-2">
            <label class="form-label">Taux horaire</label>
            <input
              v-model.number="item.unit_price"
              type="number"
              min="0"
              step="0.01"
              class="form-input bg-gray-100 cursor-not-allowed"
              readonly
            />
          </div>
          <div class="col-span-2">
            <label class="form-label">Total</label>
            <input
              :value="item.total"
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
          <div class="col-span-12 mt-2">
            <label class="form-label">Description</label>
            <input
              v-model="item.description"
              type="text"
              class="form-input"
              placeholder="Description optionnelle"
            />
          </div>
        </div>
      </div>
      <div v-if="form.items.length === 0" class="text-center py-8 text-gray-500">
        Aucune ligne ajoutée. Cliquez sur "Ajouter une ligne" pour commencer.
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { toRef } from 'vue'
import { PlusIcon } from '@heroicons/vue/24/outline'
import { TrashIcon } from '@heroicons/vue/24/outline'
import { useClientStore } from '../../stores/clients'

const clientStore = useClientStore()
const props = defineProps<{
  form: { client_id: string; items: { client_name: string; hours: number; unit_price: number; total: number; description?: string }[] }
  errors: { [key: string]: string }
}>()
const emit = defineEmits(['update:form', 'update:errors', 'update-total'])
const form = toRef(props, 'form')

const addItem = () => {
  const client = clientStore.clients.find(c => c.id === parseInt(form.value.client_id))
  form.value.items.push({
    client_name: client?.name || '',
    hours: 1,
    unit_price: client?.hourly_rate || 0,
    total: 0,
    description: '',
  })
  emit('update-total')
}

const removeItem = (index: number) => {
  form.value.items.splice(index, 1)
  emit('update-total')
}

const updateItemTotal = (index: number) => {
  const item = form.value.items[index]
  const client = clientStore.clients.find(c => c.id === parseInt(form.value.client_id))
  item.unit_price = client?.hourly_rate || 0
  item.total = item.hours * item.unit_price
  emit('update-total')
}
</script>
