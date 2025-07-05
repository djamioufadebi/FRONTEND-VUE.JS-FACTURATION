<template>
    <div class="w-full">
      <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }} {{ required ? '*' : '' }}</label>
      <select
        :id="id"
        v-model="localValue"
        :required="required"
        :class="['form-input w-full', { 'border-red-500': errorMessage }, customClass]"
        @change="$emit('update:modelValue', localValue)"
        aria-label="Sélection"
      >
        <option value="">Sélectionner une option</option>
        <option v-for="(option, index) in options" :key="index" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
    </div>
  </template>

  <script setup lang="ts">
import { computed } from 'vue';

  const props = defineProps<{
    label?: string
    modelValue: string | number | null
    options: { label: string; value: string | number }[]
    required?: boolean
    errorMessage?: string
    customClass?: string
  }>()

  const emit = defineEmits(['update:modelValue'])


  const id = computed(() => `select-${Math.random().toString(36).substr(2, 9)}`)

  const localValue = computed({
    get: () => props.modelValue,
    set: (value: string | number | null) => emit('update:modelValue', value)
  })
  </script>

  <style scoped>
  .form-input {
    @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors;
  }
  </style>