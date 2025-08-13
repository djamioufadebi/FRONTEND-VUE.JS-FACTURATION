<template>
  <div class="grid grid-cols-1 md:grid-cols-5 gap-6" :class="{ 'dark': userStore.currentUser?.dashboard_preferences?.theme === 'dark' }">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-300">Total utilisateurs</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ userStore.usersCount }}</p>
          </div>
          <div class="h-12 w-12 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
            <UsersIcon class="h-6 w-6 text-primary-600 dark:text-primary-400" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-300">Utilisateurs actifs</p>
            <p class="text-2xl font-bold text-green-600 dark:text-green-400">{{ userStore.activeUsers.length }}</p>
          </div>
          <div class="h-12 w-12 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
            <CheckCircleIcon class="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-300">Administrateurs</p>
            <p class="text-2xl font-bold text-purple-600 dark:text-purple-400">{{ adminCount }}</p>
          </div>
          <div class="h-12 w-12 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center">
            <ShieldCheckIcon class="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-300">Collaborateurs</p>
            <p class="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{{ collaboratorCount }}</p>
          </div>
          <div class="h-12 w-12 bg-yellow-100 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
            <UsersIcon class="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600 dark:text-gray-300">Propriétaires</p>
            <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ ownerCount }}</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
            <CalculatorIcon class="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useUserStore } from '../../stores/users';
import { UsersIcon } from '@heroicons/vue/24/outline';
import { CheckCircleIcon } from '@heroicons/vue/24/outline';
import { ShieldCheckIcon } from '@heroicons/vue/24/outline';
import { CalculatorIcon } from '@heroicons/vue/24/outline';

const userStore = useUserStore();

const adminCount = computed((): number => {
  if (!Array.isArray(userStore.users)) {
    console.warn('users is not an array:', userStore.users);
    return 0;
  }
  return userStore.users.filter((u) =>
    Array.isArray(u.roles) && u.roles.some((role) => {
      if (typeof role === 'object' && role !== null && 'id' in role) {
        return role.id === 'admin';
      }
      return role === 'admin';
    })
  ).length;
});

const ownerCount = computed((): number => {
  if (!Array.isArray(userStore.users)) {
    console.warn('users is not an array:', userStore.users);
    return 0;
  }
  return userStore.users.filter((u) =>
    Array.isArray(u.roles) && u.roles.some((role) => {
      if (typeof role === 'object' && role !== null && 'id' in role) {
        return role.id === 'owner';
      }
      return role === 'owner';
    })
  ).length;
});

const collaboratorCount = computed((): number => {
  if (!Array.isArray(userStore.users)) {
    console.warn('users is not an array:', userStore.users);
    return 0;
  }
  return userStore.users.filter((u) =>
    Array.isArray(u.roles) && u.roles.some((role) => {
      if (typeof role === 'object' && role !== null && 'id' in role) {
        return role.id === 'collaborator';
      }
      return role === 'collaborator';
    })
  ).length;
});
</script>

<style scoped>
/* Ajustements spécifiques */
.card {
  @apply bg-white shadow-lg rounded-lg p-6 dark:bg-gray-800;
}
.card-body {
  @apply p-4;
}
</style>