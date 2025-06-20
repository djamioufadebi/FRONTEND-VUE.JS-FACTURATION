<template>
  <div class="mb-6">
    <label class="block text-sm font-medium text-gray-700 mb-2">Mode de saisie</label>
    <div class="flex space-x-4">
      <button
        type="button"
        @click="$emit('update:mode', 'manual')"
        :class="{ 'bg-primary-600 text-white': mode === 'manual', 'bg-gray-200': mode !== 'manual' }"
        class="px-4 py-2 rounded-md font-medium transition-colors duration-200 hover:bg-primary-700"
      >
        Saisie Manuelle
      </button>
      <button
        type="button"
        @click="$emit('update:mode', 'auto')"
        :class="{ 'bg-primary-600 text-white': mode === 'auto', 'bg-gray-200': mode !== 'auto' }"
        class="px-4 py-2 rounded-md font-medium transition-colors duration-200 hover:bg-primary-700"
      >
        Scan Facture
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ mode: 'manual' | 'auto' }>()
defineEmits(['update:mode'])
</script>