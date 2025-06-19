<template>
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
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

defineProps<{
  invoice: any
}>()

const emit = defineEmits(['mark-as-sent', 'mark-as-paid'])

const markAsSent = () => emit('mark-as-sent')
const markAsPaid = () => emit('mark-as-paid')
</script>