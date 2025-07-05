<template>
    <div :class="['bg-white shadow-md rounded-lg overflow-hidden', customClass]">
      <div v-if="$slots.header" class="card-header p-4 border-b border-gray-200">
        <slot name="header"></slot>
      </div>
      <div class="card-body p-4">
        <slot></slot>
      </div>
      <div v-if="$slots.footer" class="card-footer p-4 border-t border-gray-200">
        <slot name="footer"></slot>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  defineProps<{
    customClass?: string
  }>()
  </script>

  <style scoped>
  .card-header, .card-body, .card-footer {
    @apply p-4;
  }
  </style>