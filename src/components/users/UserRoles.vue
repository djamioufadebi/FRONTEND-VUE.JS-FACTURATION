<template>
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Rôle et permissions</h3>
      </div>
      <div class="card-body">
        <div class="space-y-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">Rôle</dt>
          <dd class="mt-1">
              <span :class="getRoleClass(primaryRoleId)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                {{ userStore.getRoleInfo(primaryRoleId)?.name || 'Inconnu' }}
              </span>
            </dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Description</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ userStore.getRoleInfo(primaryRoleId)?.description || 'Aucune description' }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Permissions</dt>
            <dd class="mt-1">
              <div class="flex flex-wrap gap-1">
                <span v-for="permission in user.permissions" :key="permission" class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                  {{ permission }}
                </span>
              </div>
            </dd>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { computed, defineProps } from 'vue';
  import { useUserStore } from '../../stores/users';
  import type { User } from '../../stores/users';

    const props = defineProps<{
    user: User;
    }>();

const userStore = useUserStore();

    const primaryRoleId = computed((): string => {
    const firstRole = props.user.roles?.[0];
    if (typeof firstRole === 'string') {
        return firstRole;
    } else if (firstRole && typeof firstRole === 'object' && 'id' in firstRole) {
        return (firstRole as { id: string }).id;
    }
    return 'user';
    });

  const getRoleClass = (role: string): string => {
    const classes = {
      admin: 'bg-purple-100 text-purple-800',
      user: 'bg-blue-100 text-blue-800',
      accountant: 'bg-green-100 text-green-800',
      client: 'bg-gray-100 text-gray-800'
    };
    return classes[role as keyof typeof classes] || classes.user;
  };
  </script>

