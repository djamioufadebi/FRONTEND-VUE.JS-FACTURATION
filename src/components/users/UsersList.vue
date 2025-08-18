<template>
  <div class="card mb-5">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des utilisateurs ({{ users && Array.isArray(users) ? users.length : 0 }})
        </h3>
        <router-link
          to="/users/create"
          class="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold rounded-lg shadow hover:from-blue-700 hover:to-blue-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
        >
          <PlusIcon class="h-4 w-4 mr-1" />
          Nouveau
        </router-link>
      </div>
    </div>
    <div class="overflow-x-auto">
      <UsersFilters
        v-model:search-query="searchQuery"
        v-model:role-filter="roleFilter"
        v-model:status-filter="statusFilter"
        v-model:company-detail-filter="companyDetailFilter"
      />
      <table class="min-w-full divide-y divide-gray-100">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-3 py-2 text-left text-xs font-sm text-gray-500 uppercase tracking-wider">
              Utilisateur
            </th>
            <th class="px-3 py-2 text-left text-xs font-sm text-gray-500 uppercase tracking-wider">
              Rôle
            </th>
            <th class="px-3 py-2 text-left text-xs font-sm text-gray-500 uppercase tracking-wider">
              Statut
            </th>
            <th class="px-3 py-2 text-right text-xs font-sm text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody v-if="users.length > 0" class="bg-white divide-y divide-gray-100">
          <tr v-for="user in users" :key="user.id" class="hover:bg-gray-50 transition-colors">
            <td class="px-3 py-2 whitespace-nowrap" v-if="user && typeof user.first_name === 'string'">
              <div class="flex items-center space-x-2">
                <div class="h-8 w-8 bg-primary-500 rounded-full flex items-center justify-center">
                  <span class="text-white text-xs font-sm">{{ user.first_name.charAt(0) }}</span>
                </div>
                <div>
                    <div class="text-xs font-medium text-gray-900">
                        <router-link
                        :to="`/users/${user.id}/show`"
                        class="text-blue-600 text-[12px] hover:text-blue-800 hover:underline transition-colors"
                            >
                        {{ user.first_name }} {{ user.last_name }}
                        </router-link>
                    </div>
                  <div class="text-xs text-gray-500 truncate max-w-xs">{{ user.email }}</div>
                </div>
              </div>
            </td>
            <td class="px-3 py-2 whitespace-nowrap" v-else>
              <div class="flex items-center space-x-2">
                <div class="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span class="text-gray-500 text-xs font-medium">?</span>
                </div>
                <div>
                  <div class="text-xs font-medium text-gray-900">Utilisateur Invalide</div>
                  <div class="text-xs text-gray-500">Données manquantes</div>
                </div>
              </div>
            </td>
            <td class="px-3 py-2 whitespace-nowrap">
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                    :class="getRoleClass(computeRole(user))">
                {{ userStore.getRoleInfo(computeRole(user))?.name || '' }}
              </span>
            </td>
            <td class="px-3 py-2 whitespace-nowrap">
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                    :class="user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                {{ user.is_active ? 'Actif' : 'Inactif' }}
              </span>
            </td>
            <td class="px-3 py-2 whitespace-nowrap text-right">
              <DropdownButton button-text="Actions" :items="[
                { label: 'Voir', type: 'router-link', to: `/users/${user.id}/show`, colorClass: 'text-primary-600' },
                { label: 'Modifier', type: 'router-link', to: `/users/${user.id}/edit`, colorClass: 'text-yellow-600' },
                { label: user.is_active ? 'Désactiver' : 'Activer', action: () => $emit('toggle-user-status', user), colorClass: user.is_active ? 'text-red-600' : 'text-green-600' },
                { label: 'Supprimer', action: () => $emit('delete-user', user), colorClass: 'text-red-600' }
              ]" class="text-xs" />
            </td>
          </tr>
        </tbody>
        <tbody v-if="users.length === 0 && !userStore.loading" class="bg-white">
          <tr>
            <td colspan="5" class="p-4 text-center">
              <p class="text-sm text-gray-900">Aucun utilisateur ne correspond à vos filtres</p>
              <p class="text-gray-500 mt-1">Réinitialisez les filtres ou ajoutez un nouvel utilisateur</p>
              <button @click="resetFilters" class="mt-2 btn-primary text-sm">Réinitialiser les filtres</button>
              <router-link to="/users/create" class="mt-1 btn-primary text-sm ml-2">
                Ajouter un utilisateur
              </router-link>
            </td>
          </tr>
        </tbody>
        <tbody v-if="userStore.loading">
          <tr>
            <td colspan="5" class="flex items-center justify-center py-2">
              <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
              <span class="ml-1 text-gray-600 text-xs">Chargement...</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, watch, nextTick } from 'vue';
import { useUserStore } from '../../stores/users';
import type { User } from '../../stores/users';
import DropdownButton from '../../components/ui/DropdownButton.vue';
import UsersFilters from '../../components/users/UsersFilters.vue';
import { PlusIcon } from '@heroicons/vue/24/outline';

const props = defineProps<{
  users: User[];
}>();

const userStore = useUserStore();
const searchQuery = ref('');
const roleFilter = ref('');
const statusFilter = ref('');
const companyDetailFilter = ref('');
const isFetching = ref(false);

const computeRole = (user: User): string => {
  if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
    const role = user.roles[0];
    return typeof role === 'string' ? role : role.id;
  }
  return 'user';
};

/* const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}; */

const fetchUsersWithFilters = async () => {
  if (isFetching.value || userStore.loading) return;
  isFetching.value = true;
  console.log('Fetching users with filters:', {
    email: searchQuery.value,
    role: roleFilter.value,
    is_active: statusFilter.value === 'active' ? true : statusFilter.value === 'inactive' ? false : null,
    accountant_email: searchQuery.value,
    full_name: searchQuery.value,
    company_detail: companyDetailFilter.value
  });
  try {
    await userStore.fetchUsers({
      email: searchQuery.value,
      role: roleFilter.value,
      is_active: statusFilter.value === 'active' ? true : statusFilter.value === 'inactive' ? false : null,
      accountant_email: searchQuery.value,
      full_name: searchQuery.value,
      company_detail: companyDetailFilter.value
    });
  } catch (error) {
    console.error('Error fetching users:', error);
  } finally {
    isFetching.value = false;
  }
};

let fetchUsersDebounceTimer: ReturnType<typeof setTimeout> | null = null;
watch([searchQuery, roleFilter, statusFilter, companyDetailFilter], (newValues, oldValues) => {
  if (fetchUsersDebounceTimer) clearTimeout(fetchUsersDebounceTimer);
  if (JSON.stringify(newValues) !== JSON.stringify(oldValues)) {
    fetchUsersDebounceTimer = setTimeout(fetchUsersWithFilters, 300);
  }
});

// Réinitialiser les filtres
const resetFilters = () => {
  searchQuery.value = '';
  roleFilter.value = '';
  statusFilter.value = '';
  companyDetailFilter.value = '';
  fetchUsersWithFilters();
};

watch(() => props.users, () => {
  nextTick(() => {
    if (!isFetching.value) fetchUsersWithFilters();
  });
}, { deep: true });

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

<style scoped>
/* Responsive adjustments */
@media (max-width: 640px) {
  .table-responsive {
    display: block;
    overflow-x: auto;
    white-space: nowrap;
  }
  .table-responsive tr {
    display: flex;
    flex-direction: column;
    padding: 0.5rem 0;
    border-bottom: 1px solid #e5e7eb;
  }
  .table-responsive td {
    display: flex;
    align-items: center;
    padding: 0.25rem;
    width: 100%;
  }
  .table-responsive td::before {
    content: attr(data-label);
    font-weight: bold;
    margin-right: 0.5rem;
    min-width: 4rem;
    color: #4b5563;
  }
  .table-responsive .actions {
    justify-content: flex-end;
  }
}
</style>