<template>
    <div class="grid grid-cols-2 gap-3">
      <router-link
        to="/invoices/create"
        class="flex flex-col items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
      >
        <DocumentTextIcon class="h-6 w-6 text-blue-600 dark:text-blue-400 mb-1" />
        <span class="text-xs font-medium text-blue-900 dark:text-blue-300">Facture</span>
      </router-link>

      <router-link
        to="/clients/create"
        class="flex flex-col items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
      >
        <UsersIcon class="h-6 w-6 text-green-600 dark:text-green-400 mb-1" />
        <span class="text-xs font-medium text-green-900 dark:text-green-300">Client</span>
      </router-link>

      <router-link
        to="/expenses/create"
        class="flex flex-col items-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
      >
        <CurrencyDollarIcon class="h-6 w-6 text-orange-600 dark:text-orange-400 mb-1" />
        <span class="text-xs font-medium text-orange-900 dark:text-orange-300">Dépense</span>
      </router-link>

      <router-link
        to="/timesheets"
        class="flex flex-col items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
      >
        <ClockIcon class="h-6 w-6 text-purple-600 dark:text-purple-400 mb-1" />
        <span class="text-xs font-medium text-purple-900 dark:text-purple-300">Temps</span>
      </router-link>
    </div>
  </template>

  <script setup lang="ts">
  import { DocumentTextIcon} from '@heroicons/vue/24/outline'
  import {  UsersIcon} from '@heroicons/vue/24/outline'
  import {   CurrencyDollarIcon} from '@heroicons/vue/24/outline'
  import {  ClockIcon} from '@heroicons/vue/24/outline'

  interface Props {
    config: Record<string, any>
  }

  defineProps<Props>()
  </script>