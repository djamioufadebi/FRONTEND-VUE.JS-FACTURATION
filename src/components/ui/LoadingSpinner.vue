<template>
  <div class="flex items-center justify-center">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2" :class="colorClass"></div>
    <span v-if="label" class="ml-2 text-gray-600">{{ label }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label?: string
  colorClass?: string
}>()
</script>