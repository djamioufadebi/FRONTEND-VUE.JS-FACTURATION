<template>
    <div v-if="isOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div :class="['bg-white rounded-lg shadow-xl p-6 w-full max-w-md', customClass]">
        <div class="flex justify-between items-center border-b border-gray-200 pb-3">
          <h3 class="text-lg font-medium text-gray-900">
            <slot name="title"></slot>
          </h3>
          <button @click="close" class="text-gray-400 hover:text-gray-500">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M6 18L18 6M6 6l12 12" stroke-width="2"/>
            </svg>
          </button>
        </div>
        <div class="mt-4">
          <slot></slot>
        </div>
        <div v-if="$slots.footer" class="mt-4 border-t border-gray-200 pt-3">
          <slot name="footer"></slot>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">


  defineProps<{
    customClass?: string
  }>()

  const isOpen = defineModel<boolean>('isOpen', { default: false })

  const close = () => {
    isOpen.value = false
  }
  </script>