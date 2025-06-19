<!-- <template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Total utilisateurs</p>
            <p class="text-2xl font-bold text-gray-900">{{ userStore.usersCount }}</p>
          </div>
          <div class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <UsersIcon class="h-6 w-6 text-primary-600" />
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Utilisateurs actifs</p>
            <p class="text-2xl font-bold text-green-600">{{ userStore.activeUsers.length }}</p>
          </div>
          <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
            <CheckCircleIcon class="h-6 w-6 text-green-600" />
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Administrateurs</p>
            <p class="text-2xl font-bold text-purple-600">{{ adminCount }}</p>
          </div>
          <div class="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <ShieldCheckIcon class="h-6 w-6 text-purple-600" />
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Comptables</p>
            <p class="text-2xl font-bold text-blue-600">{{ accountantCount }}</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <CalculatorIcon class="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '../../stores/users'
import {
  UsersIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  CalculatorIcon
} from '@heroicons/vue/24/outline'

const userStore = useUserStore()

const adminCount = computed(() => userStore.users.filter(u => u.roles === 'admin').length)
const accountantCount = computed(() => userStore.users.filter(u => u.roles === 'accountant').length)
</script> -->

<template>
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Total utilisateurs</p>
            <p class="text-2xl font-bold text-gray-900">{{ userStore.usersCount }}</p>
          </div>
          <div class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <UsersIcon class="h-6 w-6 text-primary-600" />
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Utilisateurs actifs</p>
            <p class="text-2xl font-bold text-green-600">{{ userStore.activeUsers.length }}</p>
          </div>
          <div class="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
            <CheckCircleIcon class="h-6 w-6 text-green-600" />
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Administrateurs</p>
            <p class="text-2xl font-bold text-purple-600">{{ adminCount }}</p>
          </div>
          <div class="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <ShieldCheckIcon class="h-6 w-6 text-purple-600" />
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-body">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Comptables</p>
            <p class="text-2xl font-bold text-blue-600">{{ accountantCount }}</p>
          </div>
          <div class="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <CalculatorIcon class="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '../../stores/users'
import {
  UsersIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  CalculatorIcon
} from '@heroicons/vue/24/outline'

const userStore = useUserStore()

const adminCount = computed(() => {
  if (!Array.isArray(userStore.users)) {
    console.warn('users is not an array:', userStore.users)
    return 0
  }
  return userStore.users.filter(u => u.roles === 'admin').length
})

const accountantCount = computed(() => {
  if (!Array.isArray(userStore.users)) {
    console.warn('users is not an array:', userStore.users)
    return 0
  }
  return userStore.users.filter(u => u.roles === 'accountant').length
})
</script>