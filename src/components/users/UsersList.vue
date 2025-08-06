<template>
    <div class="card">
        <div class="card-header">
            <div class="flex items-center justify-between">
                <h3 class="text-lg font-medium text-gray-900">
                Liste des utilisateurs ({{ users && Array.isArray(users) ? users.length : 0 }})
                </h3>
                <router-link
                    to="/users/create"
                    class="inline-flex items-center px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold rounded-lg shadow hover:from-blue-700 hover:to-blue-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400">
                    <PlusIcon class="h-5 w-5 mr-2" />
                    Nouveau
                </router-link>
            </div>
        </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Utilisateur
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rôle
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dernière connexion
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="user in users" :key="user.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap" v-if="user && typeof user.first_name === 'string'">
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-primary-500 rounded-full flex items-center justify-center">
                    <span class="text-white font-medium">{{ user.first_name.charAt(0) }}</span>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ user.first_name }} {{ user.last_name }}</div>
                    <div class="text-sm text-gray-500">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap" v-else>
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <span class="text-gray-500 font-medium">?</span>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">Utilisateur Invalide</div>
                    <div class="text-sm text-gray-500">Données manquantes</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getRoleClass(computeRole(user))">
                  {{ userStore.getRoleInfo(computeRole(user))?.name || '' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                  {{ user.is_active ? 'Actif' : 'Inactif' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ user.updated_at ? formatDate(user.updated_at) : 'Non disponible' }}
              </td>
              <td class="px-6 py-6 whitespace-nowrap text-right">
                <DropdownButton button-text="Actions" :items="[
                  { label: 'Voir', type: 'router-link', to: `/users/${user.id}`, colorClass: 'text-primary-600' },
                  { label: 'Modifier', type: 'router-link', to: `/users/${user.id}/edit`, colorClass: 'text-yellow-600' },
                  { label: user.is_active ? 'Désactiver' : 'Activer', action: () => $emit('toggle-user-status', user), colorClass: user.is_active ? 'text-red-600' : 'text-green-600' },
                  { label: 'Supprimer', action: () => $emit('delete-user', user), colorClass: 'text-red-600' }
                ]" />
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="userStore.loading" class="flex items-center justify-center py-4">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { defineProps } from 'vue';
  import { useUserStore } from '../../stores/users';
  import type { User } from '../../stores/users';
  import DropdownButton from '../../components/ui/DropdownButton.vue';
  import { PlusIcon } from '@heroicons/vue/24/outline'

  defineProps<{
    users: User[];
  }>();

  const userStore = useUserStore();

    const computeRole = (user: User): string => {
      if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
        const role = user.roles[0];
        return typeof role === 'string' ? role : role.id;
      }
      return 'user';
    };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getRoleClass = (role: string) => {
    const classes = {
      admin: 'bg-purple-100 text-purple-800',
      user: 'bg-blue-100 text-blue-800',
      owner: 'bg-green-100 text-green-800',
      collaborator: 'bg-gray-100 text-gray-800'
    };
    return classes[role as keyof typeof classes] || classes.user;
  };
  </script>