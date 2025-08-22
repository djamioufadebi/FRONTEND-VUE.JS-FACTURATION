<template>
  <div class="mb-4">
    <label class="block text-sm font-medium text-gray-700 mb-2"
      >Mode de saisie</label
    >
    <div class="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
      <button
        type="button"
        @click="$emit('update:mode', 'manual')"
        :class="[
          'px-4 py-2 rounded-md font-medium transition-colors duration-200',
          mode === 'manual' ? 'bg-primary-600 text-white' : 'bg-gray-200',
          'hover:bg-primary-700',
        ]"
      >
        Saisie Manuelle
      </button>
      <button
        type="button"
        @click="$emit('update:mode', 'auto')"
        :class="[
          'px-4 py-2 rounded-md font-medium transition-colors duration-200',
          mode === 'auto' ? 'bg-primary-600 text-white' : 'bg-gray-200',
          'hover:bg-primary-700',
        ]"
      >
        Scanner Facture
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ mode: "manual" | "auto" }>();
defineEmits(["update:mode"]);
</script>
