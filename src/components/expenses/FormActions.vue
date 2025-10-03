<!-- <template>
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
</script> -->

<template>
  <div class="flex items-center justify-end space-x-4">
    <router-link
      to="/expenses"
      class="btn btn-secondary"
    >
      Annuler
    </router-link>
    <button
      type="submit"
      :disabled="isProcessing"
      class="btn btn-primary"
      :class="{ 'opacity-50 cursor-not-allowed': isProcessing }"
    >
      <div v-if="isProcessing" class="flex items-center">
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        Création...
      </div>
      <span v-else>Créer la Dépense</span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ isProcessing: boolean }>();
</script>

<style scoped>
.btn { @apply inline-flex items-center justify-center px-4 py-2 rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-primary { @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm; }
.btn-secondary { @apply bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-blue-500; }
</style>