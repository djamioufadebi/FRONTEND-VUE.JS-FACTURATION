<!-- <template>
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">
        Feuille de temps - {{ formatWeekRange(timesheet.week_start) }}
      </h1>
      <p class="text-gray-600">{{ timesheet.total_hours }}h totales, {{ timesheet.total_billable_hours }}h facturables</p>
    </div>
    <div class="flex flex-col sm:flex-row gap-2">
      <button
        v-if="timesheet.status === 'draft'"
        @click="copyPreviousWeek"
        class="btn-secondary"
        :disabled="loading"
      >
        <DocumentDuplicateIcon class="h-5 w-5 mr-2" />
        Copier semaine précédente
      </button>
      <button
        v-if="timesheet.status === 'approved' && timesheet.total_billable_hours > 0"
        @click="generateInvoice"
        class="btn-primary"
      >
        <DocumentTextIcon class="h-5 w-5 mr-2" />
        Générer facture
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { DocumentDuplicateIcon, DocumentTextIcon } from '@heroicons/vue/24/outline'

defineProps<{
  timesheet: any
  loading: boolean
  formatWeekRange: (weekStart: string) => string 
}>()

const emit = defineEmits(['copy-previous-week', 'generate-invoice'])

const copyPreviousWeek = () => emit('copy-previous-week')
const generateInvoice = () => emit('generate-invoice')
</script> -->

<template>
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">
        Feuille de temps - {{ formatWeekRange(timesheet.week_start) }}
      </h1>
      <p class="text-gray-600">{{ timesheet.total_hours }}h totales, {{ timesheet.total_billable_hours }}h facturables</p>
    </div>
    <div class="flex flex-col sm:flex-row gap-2">
      <button
        v-if="timesheet.status === 'draft'"
        @click="copyPreviousWeek"
        class="btn-secondary"
        :disabled="loading"
      >
        <DocumentDuplicateIcon class="h-5 w-5 mr-2" />
        Copier semaine précédente
      </button>
      <button
        v-if="timesheet.status === 'approved' && timesheet.total_billable_hours > 0"
        @click="generateInvoice"
        class="btn-primary"
      >
        <DocumentTextIcon class="h-5 w-5 mr-2" />
        Générer facture
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { DocumentDuplicateIcon, DocumentTextIcon } from '@heroicons/vue/24/outline'

defineProps<{
  timesheet: any
  loading: boolean
  formatWeekRange: (weekStart: string) => string
}>()

const emit = defineEmits(['copy-previous-week', 'generate-invoice'])

const copyPreviousWeek = () => emit('copy-previous-week')
const generateInvoice = () => emit('generate-invoice')

</script>