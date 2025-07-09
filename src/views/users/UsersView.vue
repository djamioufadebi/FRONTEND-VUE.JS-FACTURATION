<template>
    <div class="space-y-6">
      <UsersHeader />
      <UsersStats
      :admin-count="adminCount"
      :accountant-count="accountantCount" />
      <UsersFilters
        v-model:search-query="searchQuery"
        v-model:role-filter="roleFilter"
        v-model:status-filter="statusFilter"
        v-model:company-detail-filter="companyDetailFilter"
      />
      <UsersList v-if="!userStore.loading && userStore.users.length > 0" :users="userStore.users" @toggle-user-status="toggleUserStatus" @delete-user="deleteUser" />
      <div v-if="userStore.loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      <div v-else-if="userStore.users.length === 0" class="card">
        <div class="card-body">
          <div class="text-center py-8">
            <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
            <p class="mt-2 text-lg text-gray-900">Aucun utilisateur trouvé</p>
            <p class="text-gray-500">Ajoutez votre premier utilisateur</p>
            <router-link to="/users/create" class="mt-4 btn-primary">
              Ajouter un utilisateur
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </template>
  <script setup lang="ts">
  import { ref, computed, onMounted, watch } from 'vue';
  import { User, useUserStore } from '../../stores/users';
  import UsersHeader from '../../components/users/UsersHeader.vue';
  import UsersStats from '../../components/users/UsersStats.vue';
  import UsersFilters from '../../components/users/UsersFilters.vue';
  import UsersList from '../../components/users/UsersList.vue';
  import { UsersIcon } from '@heroicons/vue/24/outline';

  const userStore = useUserStore();

  const searchQuery = ref('');
  const roleFilter = ref('');
  const statusFilter = ref('');
  const companyDetailFilter = ref('');

  const adminCount = computed(() => {
    console.log('Roles data for adminCount:', userStore.users.map(u => u.roles));
    return userStore.users.filter(u => Array.isArray(u.roles) && u.roles.some(role => {

      if (typeof role === 'object' && role !== null && 'name' in role) {
        return role.name === 'admin';
      }
      return role === 'admin';
    })).length;
  });

  const accountantCount = computed(() => {
    console.log('Roles data for accountantCount:', userStore.users.map(u => u.roles));
    return userStore.users.filter(u => Array.isArray(u.roles) && u.roles.some(role => {

      if (typeof role === 'object' && role !== null && 'name' in role) {
        return role.name === 'accountant';
      }
      return role === 'accountant';
    })).length;
  });

  const fetchUsersWithFilters = async () => {
    if (userStore.loading) return;
    await userStore.fetchUsers({
      email: searchQuery.value,
      role: roleFilter.value,
      is_active: statusFilter.value === 'active' ? true : statusFilter.value === 'inactive' ? false : null,
      accountant_email: searchQuery.value,
      full_name: searchQuery.value,
      company_detail: companyDetailFilter.value
    });
  };

  let fetchUsersDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  watch([searchQuery, roleFilter, statusFilter, companyDetailFilter], () => {
    if (fetchUsersDebounceTimer) clearTimeout(fetchUsersDebounceTimer);
    fetchUsersDebounceTimer = setTimeout(fetchUsersWithFilters, 300);
  }, { immediate: false }); // Pas d'exécution immédiate

  const toggleUserStatus = async (user: User) => {
    const action = user.is_active ? 'désactiver' : 'activer';
    const userFullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
    if (confirm(`Êtes-vous sûr de vouloir ${action} l'utilisateur "${userFullName}" ?`)) {
      await userStore.updateUser(user.id, { is_active: !user.is_active });
      await fetchUsersWithFilters();
    }
  };

  const deleteUser = async (user: User) => {
    const userFullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${userFullName}" ? Cette action est irréversible.`)) {
      await userStore.deleteUser(user.id);
      await fetchUsersWithFilters();
    }
  };

  onMounted(async () => {
    await fetchUsersWithFilters();
  });
  </script>

<!-- <script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { User, useUserStore } from '../../stores/users';
import UsersHeader from '../../components/users/UsersHeader.vue';
import UsersStats from '../../components/users/UsersStats.vue';
import UsersFilters from '../../components/users/UsersFilters.vue';
import UsersList from '../../components/users/UsersList.vue';
import { UsersIcon } from '@heroicons/vue/24/outline';

const userStore = useUserStore();

const searchQuery = ref('');
const roleFilter = ref('');
const statusFilter = ref('');
const companyDetailFilter = ref('');

const adminCount = computed(() => {
  console.log('Roles data for adminCount:', userStore.users.map(u => u.roles));
  return userStore.users.filter(u => Array.isArray(u.roles) && u.roles.some(role => role.name === 'admin')).length;
});


const accountantCount = computed(() => {
  console.log('Roles data for accountantCount:', userStore.users.map(u => u.roles));
  return userStore.users.filter(u => Array.isArray(u.roles) && u.roles.some(role => role.name === 'accountant')).length;
});

const fetchUsersWithFilters = async () => {
  if (userStore.loading) return;
  await userStore.fetchUsers({
    email: searchQuery.value,
    role: roleFilter.value,
    is_active: statusFilter.value === 'active' ? true : statusFilter.value === 'inactive' ? false : null,
    accountant_email: searchQuery.value,
    full_name: searchQuery.value,
    company_detail: companyDetailFilter.value
  });
};

let fetchUsersDebounceTimer: ReturnType<typeof setTimeout> | null = null;

watch([searchQuery, roleFilter, statusFilter, companyDetailFilter], () => {
  if (fetchUsersDebounceTimer) clearTimeout(fetchUsersDebounceTimer);
  fetchUsersDebounceTimer = setTimeout(fetchUsersWithFilters, 300);
}, { immediate: false });

const toggleUserStatus = async (user: User) => {
  const action = user.is_active ? 'désactiver' : 'activer';
  const userFullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
  if (confirm(`Êtes-vous sûr de vouloir ${action} l'utilisateur "${userFullName}" ?`)) {
    await userStore.updateUser(user.id, { is_active: !user.is_active });
    await fetchUsersWithFilters();
  }
};

const deleteUser = async (user: User) => {
  const userFullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
  if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${userFullName}" ? Cette action est irréversible.`)) {
    await userStore.deleteUser(user.id);
    await fetchUsersWithFilters();
  }
};

onMounted(async () => {
  await fetchUsersWithFilters();
});
</script> -->

