<template>
  <div class="space-y-6" :class="{ 'dark': userStore.currentUser?.dashboard_preferences?.theme === 'dark' }">
    <UsersStats :admin-count="adminCount" :accountant-count="accountantCount" />
    <UsersList :users="userStore.users" @toggle-user-status="toggleUserStatus" @delete-user="deleteUser" />
    <div v-if="userStore.loading" class="card-body">
      <div class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600 dark:text-gray-300">Chargement...</span>
      </div>
    </div>
    <div v-if="userStore.users.length === 0 && !userStore.loading" class="card dark:bg-gray-800">
      <div class="card-body">
        <div class="text-center py-8">
          <UsersIcon class="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
          <p class="mt-2 text-lg text-gray-900 dark:text-white">Aucun utilisateur trouvé</p>
          <p class="text-gray-500 dark:text-gray-400">Ajoutez votre premier utilisateur</p>
          <router-link to="/users/create" class="mt-4 btn-primary dark:text-white dark:bg-primary-700 dark:hover:bg-primary-600">
            Ajouter un utilisateur
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { User, useUserStore } from '../../stores/users';
import UsersStats from '../../components/users/UsersStats.vue';
import UsersList from '../../components/users/UsersList.vue';
import { UsersIcon } from '@heroicons/vue/24/outline';
import { useToastStore } from '../../stores/toast';

const toastStore = useToastStore();
const userStore = useUserStore();

const adminCount = computed(() => {
  return userStore.users.filter(u => Array.isArray(u.roles) && u.roles.some(role => {
    if (typeof role === 'object' && role !== null && 'name' in role) {
      return role.name === 'admin';
    }
    return role === 'admin';
  })).length;
});

const accountantCount = computed(() => {
  return userStore.users.filter(u => Array.isArray(u.roles) && u.roles.some(role => {
    if (typeof role === 'object' && role !== null && 'name' in role) {
      return role.name === 'accountant';
    }
    return role === 'accountant';
  })).length;
});

const toggleUserStatus = async (user: User) => {
  const action = user.is_active ? 'désactiver' : 'activer';
  const userFullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
  if (confirm(`Êtes-vous sûr de vouloir ${action} l'utilisateur "${userFullName}" ?`)) {
    await userStore.updateUser(user.id, { is_active: !user.is_active });
    toastStore.showToast('Utilisateur désactivé avec succès !', 'success');
    await fetchUsersWithFilters();
  }
};

const deleteUser = async (user: User) => {
  const userFullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
  if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${userFullName}" ? Cette action est irréversible.`)) {
    await userStore.deleteUser(user.id);
    toastStore.showToast('Utilisateur supprimé avec succès !', 'success');
    await fetchUsersWithFilters();
  }
};

const fetchUsersWithFilters = async () => {
  await userStore.fetchUsers();
};

onMounted(async () => {
  await fetchUsersWithFilters();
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
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors dark:bg-primary-700 dark:hover:bg-primary-600;
}
</style>