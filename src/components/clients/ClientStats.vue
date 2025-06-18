<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg sm:text-xl font-medium text-gray-900">Statistiques</h3>
    </div>
    <div class="card-body">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-500">Factures totales</span>
          <span class="text-lg font-bold text-gray-900">0</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-500">Montant total</span>
          <span class="text-lg font-bold text-gray-900">0,00 $</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-500">Dernière facture</span>
          <span class="text-sm text-gray-900">Aucune</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  client: any
}>()
</script>