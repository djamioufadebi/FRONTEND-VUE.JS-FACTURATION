<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
      <!-- Titre et description -->
      <div class="flex-1">
        <h1 class="text-3xl font-bold text-gray-900 tracking-tight">
          Gestion des Feuilles de Temps
        </h1>
        <p class="mt-2 text-sm text-gray-600">
          Suivez vos heures de travail et générez des factures en toute simplicité.
        </p>
      </div>

      <!-- Actions et boutons -->
      <div class="flex flex-col sm:flex-row gap-3">
        <!-- Bouton Facture Rapide -->
        <!-- <button
          @click="$emit('show-quick-invoice-modal')"
          class="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out"
        >
          <BoltIcon class="h-5 w-5 mr-2" />
          Facture Rapide
        </button> -->


        <button
          @click="navigateToCreate"
          class="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 ease-in-out">
          <PlusIcon class="h-5 w-5 mr-2" />
          Nouvelle Feuille
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/* import { BoltIcon } from '@heroicons/vue/24/outline' */
import {  PlusIcon } from '@heroicons/vue/24/outline'
import { useRouter } from 'vue-router'
import { defineEmits } from 'vue'

const emit = defineEmits(['show-quick-invoice-modal'])
const router = useRouter()

const navigateToCreate = () => {
  router.push({ name: 'createTimesheet' })
}
</script>

