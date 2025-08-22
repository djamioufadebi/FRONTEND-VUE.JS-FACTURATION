<template>
  <div class="flex items-center justify-end space-x-4">
    <button
      type="submit"
      :disabled="isProcessing"
      class="btn-primary inline-flex items-center px-6 py-3 rounded-md text-white hover:bg-blue-700 transition font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      :class="{ 'opacity-50 cursor-not-allowed': isProcessing }"
    >
      <span v-if="isProcessing">Création...</span>
      <span v-else>Créer</span>
    </button>
    <router-link
      to="/expenses"
      class="btn-secondary inline-flex items-center px-4 py-2 rounded-md text-gray-700 hover:bg-gray-100 transition font-medium"
    >
      Annuler
    </router-link>
  </div>
</template>

<script setup lang="ts">
defineProps<{ isProcessing: boolean }>();
</script>
