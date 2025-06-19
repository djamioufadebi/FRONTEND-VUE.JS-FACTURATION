<template>
  <div class="card bg-white shadow-sm rounded-lg overflow-hidden">
    <div v-if="$slots.header" class="card-header p-4 sm:p-6 bg-gray-50">
      <slot name="header"></slot>
    </div>
    <div class="card-body p-4 sm:p-6">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>