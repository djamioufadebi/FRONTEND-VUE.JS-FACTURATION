<!-- <template>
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
                placeholder="Notes ou conditions particulières...">
            </textarea>
        </div>
        <div class="space-y-3">

            <div class="flex justify-between">
                <span class="text-sm font-medium text-gray-600">Sous-total:</span>
                <span class="text-sm font-medium text-gray-900">
                    {{ subtotal }}
                </span>
            </div>

            <div class="flex justify-between">
                <span class="text-sm font-medium text-gray-600">TPS ({{ invoiceStore.TPS_RATE }}%):</span>
                <span class="text-sm font-medium text-gray-900">
                    {{ tpsAmount }}
                </span>
            </div>

            <div class="flex justify-between">
                <span class="text-sm font-medium text-gray-600">TVQ ({{ invoiceStore.TVQ_RATE }}%):</span>
                <span class="text-sm font-medium text-gray-900">
                    {{ tvqAmount }}
                </span>
            </div>

            <div class="border-t pt-3">
                <div class="flex justify-between">
                    <span class="text-lg font-bold text-gray-900">Total:</span>
                    <span class="text-lg font-bold text-gray-900">
                        {{total }}
                    </span>
                </div>
            </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useInvoiceStore } from '../../stores/invoices'

const props = defineProps<{
  form: { notes: string }
  subtotal: number
  taxAmount: number
  total: number
}>()

const emit = defineEmits(['update:form'])

const form = toRef(props, 'form')
const invoiceStore = useInvoiceStore()

const tpsAmount = computed(() => invoiceStore.calculateTaxes(props.subtotal).tps)
const tvqAmount = computed(() => invoiceStore.calculateTaxes(props.subtotal).tvq)

</script> -->
<template>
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
            <span class="text-sm font-medium text-gray-900">{{ subtotal }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm font-medium text-gray-600">TPS ({{ invoiceStore.TPS_RATE }}%):</span>
            <span class="text-sm font-medium text-gray-900">{{ tpsAmount }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm font-medium text-gray-600">TVQ ({{ invoiceStore.TVQ_RATE }}%):</span>
            <span class="text-sm font-medium text-gray-900">{{ tvqAmount }}</span>
          </div>
          <div class="border-t pt-3">
            <div class="flex justify-between">
              <span class="text-lg font-bold text-gray-900">Total:</span>
              <span class="text-lg font-bold text-gray-900">{{ total }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useInvoiceStore } from '../../stores/invoices'

const props = defineProps<{
  form: { notes: string }
  subtotal: number
  taxAmount: number
  total: number
}>()
const emit = defineEmits(['update:form'])
const form = toRef(props, 'form')
const invoiceStore = useInvoiceStore()
const tpsAmount = computed(() => invoiceStore.calculateTaxes(props.subtotal).tps)
const tvqAmount = computed(() => invoiceStore.calculateTaxes(props.subtotal).tvq)
</script>
