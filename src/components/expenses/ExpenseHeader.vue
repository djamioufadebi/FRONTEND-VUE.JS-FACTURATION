<template>
  <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
    <div>
      <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight mb-1">Dépenses</h1>
      <p class="text-gray-500 text-base">Gérez vos dépenses et téléchargez vos reçus</p>
    </div>
    <div class="flex flex-col sm:flex-row gap-3">
      <router-link
        :to="{ name: 'CreateExpense' }"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gray-100 text-gray-800 font-semibold hover:bg-gray-200 transition focus:outline-none focus:ring-2 focus:ring-gray-300 shadow-sm"
      >
        <PlusIcon class="h-5 w-5 mr-2 text-gray-600" />
        Ajouter
      </router-link>
      <button
        @click="showCameraModal = true"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold hover:from-blue-600 hover:to-indigo-700 transition focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg">
        <CameraIcon class="h-5 w-5 mr-2 text-white" />
        Scanner
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {  PlusIcon } from '@heroicons/vue/24/outline'
import {  CameraIcon } from '@heroicons/vue/24/outline'

/* import { useExpenseStore } from '../../stores/expenses' */

defineEmits(['update:show-camera-modal'])

/* const expenseStore = useExpenseStore() */
const showCameraModal = ref(false)

defineExpose({ showCameraModal })
</script>