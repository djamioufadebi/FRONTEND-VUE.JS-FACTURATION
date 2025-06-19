<template>
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">{{ user.first_name }} {{ user.last_name }}</h1>
      <p class="text-gray-600">Détails de l'utilisateur</p>
    </div>
    <div class="flex items-center space-x-4">
      <button @click="editMode = !editMode" class="btn-secondary">
        <PencilIcon class="h-5 w-5 mr-2" />
        {{ editMode ? 'Annuler' : 'Modifier' }}
      </button>
      <button 
        @click="$emit('toggle-user-status')"
        :class="user.is_active ? 'btn-danger' : 'btn-success'"
      >
        {{ user.is_active ? 'Désactiver' : 'Activer' }}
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