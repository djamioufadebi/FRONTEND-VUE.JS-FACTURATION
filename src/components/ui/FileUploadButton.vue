<template>
    <label :class="['btn', 'cursor-pointer', ...buttonClasses]">
      <slot></slot>
      <input 
        type="file" 
        class="hidden" 
        :accept="accept" 
        @change="handleFileChange" 
      />
    </label>
  </template>
  
  <script setup lang="ts">
  const props = defineProps({
    accept: {
      type: String,
      default: 'image/jpeg,image/png,application/pdf/*'
    },
    buttonClasses: {
      type: Array,
      default: () => ['btn-primary']
    }
  });
  
  const emit = defineEmits(['file-selected']);
  
  const handleFileChange = (event: Event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      emit('file-selected', file);
    }
  };
  </script>
  
  <style scoped>
  .btn { @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
  .btn-primary { @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm; }
  </style>