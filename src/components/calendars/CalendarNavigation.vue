<template>
  <div class="card">
    <div class="card-body">
      <div v-if="loading" class="text-center py-4 text-gray-600 dark:text-gray-400">Chargement...</div>
      <div v-else class="flex items-center justify-between">
        <button @click="$emit('navigate', 'prev')" :disabled="loading" class="btn-secondary">
          <ChevronLeftIcon class="h-5 w-5 mr-2" /> Semaine précédente
        </button>
        <div class="text-center">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">{{ formatWeekRange(selectedWeek) }}</h2>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ totalHours }}h • {{ formatCurrency(totalAmount) }} à facturer
          </p>
        </div>
        <button @click="$emit('navigate', 'next')" :disabled="loading" class="btn-secondary">
          Semaine suivante <ChevronRightIcon class="h-5 w-5 ml-2" />
        </button>
      </div>
      <div class="mt-4 flex items-center justify-center space-x-4">
        <button @click="$emit('go-to-current')" :disabled="loading" class="btn-secondary text-sm">Semaine actuelle</button>
        <input
          type="week"
          :value="getWeekInputValue(selectedWeek)"
          @change="$emit('week-change', $event)"
          :disabled="loading"
          class="form-input text-sm"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, } from '@heroicons/vue/24/outline'
import {  ChevronRightIcon } from '@heroicons/vue/24/outline'

import { formatCurrency } from '../../utils/utils'
import {  getWeekInputValue } from '../../utils/utils'
import { formatWeekRange } from '../../utils/utils'

defineProps<{
  selectedWeek: string
  totalHours: number
  totalAmount: number
  loading: boolean
}>()
defineEmits(['navigate', 'go-to-current', 'week-change'])
</script>