<template>
  <div class="flex items-center justify-between py-6 px-8 bg-white rounded-lg shadow-md">
    <div>
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ user.first_name }} {{ user.last_name }}</h1>
      <p class="text-gray-500 mt-1 text-sm">Détails de l'utilisateur</p>
    </div>
    <div class="flex items-center space-x-3">
      <button
        @click="$emit('update:edit-mode', !editMode)"
        class="flex items-center px-4 py-2 rounded-lg border border-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-semibold transition-colors duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <PencilIcon class="h-5 w-5 mr-2" />
        <span>{{ editMode ? 'Annuler' : 'Modifier' }}</span>
      </button>
      <button
        @click="$emit('toggle-user-status')"
        :class="[
          'flex items-center px-4 py-2 rounded-lg font-semibold transition-colors duration-200 shadow-sm focus:outline-none focus:ring-2',
          user.is_active
            ? 'bg-red-50 text-red-700 border border-red-600 hover:bg-red-600 hover:text-white focus:ring-red-400'
            : 'bg-green-50 text-green-700 border border-green-600 hover:bg-green-600 hover:text-white focus:ring-green-400'
        ]"
      >
        <span>{{ user.is_active ? 'Désactiver' : 'Activer' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { PencilIcon } from '@heroicons/vue/24/outline'
import type { User } from '../../stores/users'

defineProps<{
  user: User
  editMode: boolean
}>()

defineEmits(['toggle-user-status', 'update:edit-mode'])
</script>