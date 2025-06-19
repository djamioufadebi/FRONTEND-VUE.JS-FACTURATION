<template>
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
</script>