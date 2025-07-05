<!-- <template>
  <div class="overflow-x-auto">
    <div class="min-w-full divide-y divide-gray-200">

      <div class="hidden sm:block">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">

            <tr>
              <th v-for="column in columns" :key="column.key" :scope="column.scope || 'col'" :class="['px-6 py-4 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider', column.headerClass]">
                {{ column.label }}
              </th>
            </tr>

          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="(item, index) in items" :key="index" class="hover:bg-gray-50" :class="rowClass">
              <td v-for="column in columns" :key="column.key" :class="['px-6 py-6 whitespace-nowrap', column.cellClass]">
                <slot :name="`cell-${column.key}`" :item="item">{{ item[column.key] }}</slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="sm:hidden">
        <div v-for="(item, index) in items" :key="index" class="border-b border-gray-200 py-6">
          <div class="px-4">
            <div v-for="column in columns" :key="column.key" class="mt-2 first:mt-0">
              <p class="text-sm font-medium text-gray-900">{{ column.label }}:</p>
              <slot :name="`cell-${column.key}`" :item="item">{{ item[column.key] }}</slot>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  columns: { key: string; label: string; scope?: string; headerClass?: string; cellClass?: string }[]
  items: any[]
  rowClass?: string
}>()
</script> -->

<!-- components/ui/Table.vue -->
<template>
    <table :class="['w-full divide-y divide-gray-200', customClass]">
      <thead class="bg-gray-50">
        <tr>
          <th v-for="(header, index) in headers" :key="index" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
            {{ header }}
          </th>
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        <tr v-for="(row, rowIndex) in rows" :key="rowIndex" class="hover:bg-gray-50">
          <td v-for="(cell, cellIndex) in row" :key="cellIndex" class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
            {{ cell }}
          </td>
        </tr>
      </tbody>
    </table>
  </template>

  <script setup lang="ts">
  defineProps<{
    headers: string[]
    rows: string[][]
    customClass?: string
  }>()
  </script>

  <style scoped>
  table {
    @apply w-full border-collapse;
  }
  th, td {
    @apply px-6 py-3;
  }
  </style>