<template>
  <div class="flex flex-col items-center justify-center max-w-sm mx-auto mt-10">
    <div class="w-full rounded-lg shadow-lg">
      <div class="flex flex-col items-center justify-center p-5 bg-white">
        <camera :resolution="{ width: 375, height: 812 }" autoplay></camera>
        <button @click="$emit('close')" class="mt-5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded inline-flex items-center">
          <XMarkIcon class="h-5 w-5 mr-2" />
          Annuler
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits(['close'])

import { XMarkIcon } from '@heroicons/vue/24/outline';

</script>

<style scoped>

</style>
