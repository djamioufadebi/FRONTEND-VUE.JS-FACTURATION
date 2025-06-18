<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg sm:text-xl font-medium text-gray-900">Factures récentes</h3>
        <router-link :to="`/invoices/create?client=${client.id}`" class="btn-primary">
          Nouvelle facture
        </router-link>
      </div>
    </div>
    <div class="card-body">
      <div class="text-center py-6 sm:py-8">
        <DocumentTextIcon class="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
        <p class="mt-2 text-sm sm:text-base text-gray-500">Aucune facture pour ce client</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DocumentTextIcon } from '@heroicons/vue/24/outline'

defineProps<{
  client: any
}>()
</script>