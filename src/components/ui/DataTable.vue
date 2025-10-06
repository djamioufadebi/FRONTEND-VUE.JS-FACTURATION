<template>
    <div class="w-full">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-for="(column, index) in props.columns"
              :key="index"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
              @click="sort(column.key)"
              :class="{ 'bg-gray-100': sortKey === column.key }"
            >
              {{ column.label }}
              <span v-if="sortKey === column.key" class="ml-1">
                <svg
                  v-if="sortOrder === 'asc'"
                  class="h-4 w-4 inline"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M5 15l7-7 7 7H5z" />
                </svg>
                <svg
                  v-else
                  class="h-4 w-4 inline"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M5 5l7 7 7-7H5z" />
                </svg>
              </span>
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="(item, index) in paginatedData" :key="index" class="hover:bg-gray-50">
            <td
              v-for="(column, colIndex) in props.columns"
              :key="colIndex"
              class="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
            >
              {{ item[column.key] }}
            </td>
          </tr>
        </tbody>
      </table>
      <Pagination
        v-if="totalItems > itemsPerPage"
        :total-items="totalItems"
        :per-page="itemsPerPage"
        :current-page="currentPage"
        :total-pages="totalPages"
        @page-changed="onPageChanged"
      />
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed } from 'vue'
  import  Pagination  from './Pagination.vue'

  const props = defineProps<{
    columns: { label: string; key: string }[]
    data: any[]
    totalItems?: number
    itemsPerPage?: number
    customClass?: string
  }>()

  const emit = defineEmits(['update:currentPage'])

  const currentPage = defineModel<number>('currentPage', { default: 1 })
  const sortKey = ref<string>('')
  const sortOrder = ref<'asc' | 'desc'>('asc')

  // Calcul des valeurs par défaut avec des types explicites
  const computedTotalItems = computed(() => props.totalItems ?? props.data.length)
  const computedItemsPerPage = computed(() => props.itemsPerPage ?? 10)

  // Nombre total de pages pour la pagination
  const totalPages = computed(() => {
    const per = computedItemsPerPage.value || 1
    return Math.max(1, Math.ceil(computedTotalItems.value / per))
  })

  const paginatedData = computed(() => {
    const start = (currentPage.value - 1) * computedItemsPerPage.value
    let result = [...props.data]
    if (sortKey.value) {
      result.sort((a, b) => {
        const aValue = a[sortKey.value]
        const bValue = b[sortKey.value]
        return sortOrder.value === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1)
      })
    }
    return result.slice(start, start + computedItemsPerPage.value)
  })

  const sort = (key: string) => {
    if (sortKey.value === key) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortOrder.value = 'asc'
    }
  }

  const totalItems = computed(() => computedTotalItems.value)
  const itemsPerPage = computed(() => computedItemsPerPage.value)

  const onPageChanged = (p: number) => {
    currentPage.value = p
    emit('update:currentPage', p)
  }
  </script>

  <style scoped>
  table { @apply w-full border-collapse; }
  th, td { @apply px-6 py-3; }
  </style>