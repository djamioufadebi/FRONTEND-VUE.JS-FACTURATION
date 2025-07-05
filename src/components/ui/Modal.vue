<!-- <template>
    <div v-if="visible" class="modal-overlay" @click.self="close">
        <div class="modal-content">
            <button class="modal-close" @click="close">&times;</button>
            <slot />
        </div>
    </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
    visible: {
        type: Boolean,
        required: true
    }
})

const emit = defineEmits(['close'])

function close() {
    emit('close')
}
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}
.modal-content {
    background: #fff;
    padding: 2rem;
    border-radius: 8px;
    min-width: 300px;
    position: relative;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
.modal-close {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: transparent;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
}
</style> -->

<!-- components/ui/Modal.vue -->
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