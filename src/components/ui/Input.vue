<template>
    <div class="w-full">
      <label :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }} {{ required ? '*' : '' }}</label>
      <input
        :id="id"
        v-model="localValue"
        :type="type"
        :required="required"
        :class="['form-input w-full', { 'border-red-500': errorMessage }, customClass]"
        @input="$emit('update:modelValue', $event.target.value)"
      />
      <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
    </div>
  </template>

  <script setup lang="ts">
  import { computed } from 'vue'

  defineProps<{
    label?: string
    modelValue: string
    type?: string
    required?: boolean
    errorMessage?: string
    customClass?: string
  }>()

  const emit = defineEmits(['update:modelValue'])

  const id = computed(() => `input-${Math.random().toString(36).substr(2, 9)}`)

  const localValue = computed({
    get: () => modelValue,
    set: (value: string) => emit('update:modelValue', value)
  })
  </script>

  <style scoped>
  .form-input {
    @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors;
  }
  </style>