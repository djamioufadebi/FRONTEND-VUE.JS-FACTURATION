<template>
    <div class="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200">
      <div class="flex-1 flex justify-between sm:justify-end">
        <button
          @click="currentPage = Math.max(1, currentPage - 1)"
          :disabled="currentPage === 1"
          class="btn-secondary mr-2 px-3 py-1 rounded"
        >
          Précédent
        </button>
        <button
          @click="currentPage = Math.min(totalPages, currentPage + 1)"
          :disabled="currentPage === totalPages"
          class="btn-primary px-3 py-1 rounded"
        >
          Suivant
        </button>
      </div>
      <span class="text-sm text-gray-700">
        Page {{ currentPage }} sur {{ totalPages }}
      </span>
    </div>
  </template>

  <script setup lang="ts">
  import { computed } from 'vue'

  const props = defineProps<{
    totalItems: number
    itemsPerPage: number
  }>()

  const emit = defineEmits(['update:currentPage'])

  const currentPage = defineModel<number>('currentPage', { default: 1 })

  const totalPages = computed(() => Math.ceil(props.totalItems / props.itemsPerPage))
  </script>

  <style scoped>
  .btn-primary {
    @apply bg-indigo-600 text-white hover:bg-indigo-700;
  }
  .btn-secondary {
    @apply bg-gray-200 text-gray-700 hover:bg-gray-300;
  }
  </style>