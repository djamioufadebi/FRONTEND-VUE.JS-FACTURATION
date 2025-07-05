<template>
    <div class="w-full">
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex space-x-8">
          <button
            v-for="(tab, index) in tabs"
            :key="index"
            @click="activeTab = tab.value"
            :class="['py-2 px-4 text-sm font-medium', activeTab === tab.value ? 'border-b-2 border-indigo-500 text-indigo-600' : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300']"
          >
            {{ tab.label }}
          </button>
        </nav>
      </div>
      <div class="py-4">
        <slot :name="activeTab"></slot>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref } from 'vue'

  defineProps<{
    tabs: { label: string; value: string }[]
  }>()

  const activeTab = ref<string>((tabs && tabs.length > 0) ? tabs[0].value : '')
  </script>

  <style scoped>
  button {
    @apply focus:outline-none;
  }
  </style>