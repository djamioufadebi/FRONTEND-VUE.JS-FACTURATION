<template>
  <div class="text-center py-8">
    <component :is="icon" class="mx-auto h-12 w-12 sm:h-16 sm:w-16" :class="iconClass" />
    <p class="mt-2 text-lg sm:text-xl text-gray-900">{{ title }}</p>
    <p class="text-gray-500">{{ description }}</p>
    <slot name="action"></slot>
  </div>
</template>

<script setup lang="ts">
import { DocumentTextIcon } from '@heroicons/vue/24/outline'

defineProps<{
  title: string
  description: string
  icon?: any
  iconClass?: string
}>()

defineDefaults({
  icon: DocumentTextIcon,
  iconClass: 'text-gray-400'
})
</script>