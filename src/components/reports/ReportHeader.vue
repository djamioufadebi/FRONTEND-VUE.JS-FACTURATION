<template>
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Rapports</h1>
      <p class="text-gray-600">Générez et exportez vos rapports financiers</p>
    </div>
    <button @click="$emit('reset-filters')" class="text-sm text-blue-600 hover:text-blue-800">Réinitialiser les filtres</button>
  </div>
</template>

<script setup lang="ts">
defineEmits(['reset-filters'])
</script>