<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
    <router-link :to="{name : 'Timesheets'}" class="card hover:shadow-md transition-shadow cursor-pointer">
      <div class="card-body">
        <div class="flex items-center">
          <div class="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <ClockIcon class="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-600">Temps cette semaine</p>
            <p class="text-lg font-bold text-gray-900">00h</p>
             {{ totalHoursThisWeek }}
          </div>
        </div>
      </div>
    </router-link>
    <button @click="$emit('show-quick-invoice')" class="card hover:shadow-md transition-shadow cursor-pointer text-left">
      <div class="card-body">
        <div class="flex items-center">
          <div class="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
            <BoltIcon class="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-600">Facture rapide</p>
            <p class="text-sm text-gray-500">Créer maintenant</p>
          </div>
        </div>
      </div>
    </button>
    <router-link :to="{name : 'CreateExpense'}" class="card hover:shadow-md transition-shadow cursor-pointer">
      <div class="card-body">
        <div class="flex items-center">
          <div class="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
            <PlusIcon class="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-600">Nouvelle dépense</p>
            <p class="text-sm text-gray-500">Ajouter </p>
          </div>
        </div>
      </div>
    </router-link>
    <router-link :to="{name : 'CreateClient'}" class="card hover:shadow-md transition-shadow cursor-pointer">
      <div class="card-body">
        <div class="flex items-center">
          <div class="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
            <UserPlusIcon class="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-600">Nouveau client</p>
            <p class="text-sm text-gray-500">Ajouter </p>
          </div>
        </div>
      </div>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue'
import { UserPlusIcon } from '@heroicons/vue/24/outline'
import { PlusIcon } from '@heroicons/vue/24/outline'
import { BoltIcon } from '@heroicons/vue/24/outline'
import { ClockIcon } from '@heroicons/vue/24/outline'



/* defineProps, */
/*  import { useTimesheetStore } from '../../stores/timesheets' */

  defineProps<{
  totalHoursThisWeek: number
}>()
const emit = defineEmits(['show-quick-invoice'])
/* const timesheetStore = useTimesheetStore() */
</script>