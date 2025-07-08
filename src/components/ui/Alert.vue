<template>
    <div :class="['rounded-lg p-4', typeClass]" role="alert">
      <slot></slot>
    </div>
  </template>

  <script setup lang="ts">

import { computed } from 'vue';

  const props = defineProps<{
    type: 'success' | 'error' | 'warning' | 'info'
  }>()

  const typeClass = computed(() => {
    switch (props.type) {
      case 'success': return 'bg-green-50 text-green-700'
      case 'error': return 'bg-red-50 text-red-700'
      case 'warning': return 'bg-yellow-50 text-yellow-700'
      case 'info': return 'bg-blue-50 text-blue-700'
      default: return 'bg-gray-50 text-gray-700'
    }
  })
  </script>