<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Informations personnelles</h3>
    </div>
    <div class="card-body">
      <form v-if="editMode" @submit.prevent="$emit('update', true)" class="space-y-4">
        <div>
          <label class="form-label">Nom complet</label>
          <input v-model="editForm.name" type="text" class="form-input" required />
        </div>
        <div>
          <label class="form-label">Email</label>
          <input v-model="editForm.email" type="email" class="form-input" required />
        </div>
        <div>
          <label class="form-label">Téléphone</label>
          <input v-model="editForm.phone" type="tel" class="form-input" />
        </div>

        <div class="flex items-center space-x-4 pt-4">
          <button type="submit" class="btn-primary">Sauvegarder</button>
          <button type="button" @click="$emit('update', false)" class="btn-secondary">Annuler</button>
        </div>
      </form>

      <div v-else class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">Email</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ user.email }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ user.phone || 'Non renseigné' }}</dd>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div>
            <dt class="text-sm font-medium text-gray-500">Statut</dt>
            <dd class="mt-1">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                {{ user.is_active ? 'Actif' : 'Inactif' }}
              </span>
            </dd>
          </div>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500">Créé le</dt>
          <dd class="mt-1 text-sm text-gray-900">{{ formatDate(user.created_at) }}</dd>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import type { User } from '../../stores/users'

defineProps<{
  user: User
  editMode: boolean
  editForm: { name: string; email: string; phone: string }
}>()

defineEmits(['update'])

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

</script>