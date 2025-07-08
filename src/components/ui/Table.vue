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