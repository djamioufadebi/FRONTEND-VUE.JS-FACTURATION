<template>
  <div class="flex items-center justify-end space-x-4">
    <router-link to="/expenses" class="btn-secondary">Annuler</router-link>
    <button
      type="submit"
      :disabled="isProcessing"
      class="btn-primary"
      :class="{ 'opacity-50 cursor-not-allowed': isProcessing }"
    >
      <span v-if="isProcessing">Création...</span>
      <span v-else>Créer la dépense</span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ isProcessing: boolean }>()
</script>