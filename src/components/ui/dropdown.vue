
<template>
    <div class="relative inline-block text-left">
      <button @click="toggleDropdown" class="btn-primary px-4 py-2 rounded-lg flex items-center">
        {{ selectedOption?.label || 'Options' }}
        <svg class="ml-2 h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M6 8l4 4 4-4H6z"/>
        </svg>
      </button>
      <div v-if="isOpen" class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
        <div class="py-1" role="menu">
          <a v-for="(option, index) in options" :key="index" @click="selectOption(option)" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">
            {{ option.label }}
          </a>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'

  defineProps<{
    options: { label: string; value: string | number }[]
    customClass?: string
  }>()

  const emit = defineEmits(['update:selected'])

  const isOpen = ref(false)
  const selectedOption = defineModel<{ label: string; value: string | number } | null>('selected', { default: null })

  const toggleDropdown = () => {
    isOpen.value = !isOpen.value
  }

  const selectOption = (option: { label: string; value: string | number }) => {
    selectedOption.value = option
    emit('update:selected', option.value)
    isOpen.value = false
  }

  const handleClickOutside = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.relative')) {
      isOpen.value = false
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
  })

  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
  })
  </script>

  <style scoped>
  .btn-primary {
    @apply bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500;
  }
  </style>