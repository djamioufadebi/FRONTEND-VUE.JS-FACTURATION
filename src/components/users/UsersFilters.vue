<template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="form-label">Rechercher</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              :value="searchQuery"
              type="text"
              placeholder="Nom, email..."
              class="pl-10 form-input"
              @input="$emit('update:search-query', $event.target.value)"
            />
          </div>
        </div>
        
        <div>
          <label class="form-label">Rôle</label>
          <select
            :value="roleFilter"
            class="form-input"
            @change="$emit('update:role-filter', $event.target.value)"
          >
            <option value="">Tous les rôles</option>
            <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
              {{ role.name }}
            </option>
          </select>
        </div>
        
        <div>
          <label class="form-label">Statut</label>
          <select
            :value="statusFilter"
            class="form-input"
            @change="$emit('update:status-filter', $event.target.value)"
          >
            <option value="">Tous</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '../../stores/users'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'

defineProps<{
  searchQuery: string
  roleFilter: string
  statusFilter: string
}>()

defineEmits(['update:search-query', 'update:role-filter', 'update:status-filter'])

const userStore = useUserStore()
</script>