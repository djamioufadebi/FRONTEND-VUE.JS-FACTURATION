<template>
  <div class="card shadow-lg rounded-lg bg-white p-6">
    <div class="card-header mb-4">
      <h3 class="text-xl font-semibold text-gray-800">Actions</h3>
    </div>
    <div class="card-body">
      <div class="flex flex-col md:flex-row gap-4 justify-end">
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


defineProps<{
  invoice: any
}>()

const emit = defineEmits(['mark-as-sent', 'mark-as-paid'])

</script>