<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">Lignes de facture</h3>
        <button type="button" @click="addItem" class="btn-secondary">
          <PlusIcon class="h-5 w-5 mr-2" />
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
              :class="{ 'border-red-500': errors[`items[${index}].description`] }"
            />
            <p v-if="errors[`items[${index}].description`]" class="mt-1 text-sm text-red-600">{{ errors[`items[${index}].description`] }}</p>
          </div>
          <div class="col-span-2">
            <label class="form-label">Quantité</label>
            <input
              v-model.number="item.quantity"
              type="number"
              min="1"
              class="form-input"
              @input="updateItemTotal(index)"
              :class="{ 'border-red-500': errors[`items[${index}].quantity`] }"
            />
            <p v-if="errors[`items[${index}].quantity`]" class="mt-1 text-sm text-red-600">{{ errors[`items[${index}].quantity`] }}</p>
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
              :class="{ 'border-red-500': errors[`items[${index}].unit_price`] }"
            />
            <p v-if="errors[`items[${index}].unit_price`]" class="mt-1 text-sm text-red-600">{{ errors[`items[${index}].unit_price`] }}</p>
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

const props = defineProps<{
  form: { items: { description: string; quantity: number; unit_price: number; total: number }[] }
  errors: { [key: string]: string }
}>()

const emit = defineEmits(['update:form', 'update:errors', 'update-total'])

const form = toRef(props, 'form')

const addItem = () => {
  form.value.items.push({ description: '', quantity: 1, unit_price: 0, total: 0 })
  emit('update-total')
}

const removeItem = (index: number) => {
  form.value.items.splice(index, 1)
  emit('update-total')
}

const updateItemTotal = (index: number) => {
  const item = form.value.items[index]
  item.total = item.quantity * item.unit_price
  emit('update-total')
}
//Le formatage de la devise doit se fait en fonction de la devise du client sélectionné, puisque chaque client peut avoir une devise différente.

/* const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency }).format(amount)
} */
</script>