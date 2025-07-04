<template>
  <div class="card shadow-lg rounded-lg bg-white p-6">
    <div class="card-header mb-4">
      <h3 class="text-xl font-semibold text-gray-800">Actions</h3>
    </div>
    <div class="card-body">
      <div class="flex flex-col md:flex-row gap-4 justify-end">
        <!-- <button
          v-if="invoice.status === 'draft'"
          @click="markAsSent"
          class="px-6 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium shadow transition">
          Marquer comme envoyée
        </button>
        <button
          v-if="invoice.status === 'sent'"
          @click="markAsPaid"
          class="px-6 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white font-medium shadow transition">
          Marquer comme payée
        </button> -->
        <router-link
          :to="`/invoices/${invoice.id}/edit`"
          class="px-6 py-2 rounded-md bg-green-400 hover:bg-gray-300 text-gray-800 font-medium shadow text-center transition">
          Modifier la facture
        </router-link>
        <router-link
          :to="`/invoices`"
          class="px-6 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium shadow text-center transition">
          Retour
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'



/* Mettre en place markAsSent et markAsPaid */



defineProps<{
  invoice: any
}>()

const emit = defineEmits(['mark-as-sent', 'mark-as-paid'])

/* const markAsSent = () => emit('mark-as-sent')
const markAsPaid = () => emit('mark-as-paid') */
</script>