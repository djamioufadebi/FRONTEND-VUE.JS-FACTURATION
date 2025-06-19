<!-- <template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
        <p class="text-gray-600">Gérez les utilisateurs, rôles et permissions</p>
      </div>
      <router-link to="/users/create" class="btn-primary">
        <PlusIcon class="h-5 w-5 mr-2" />
        Nouveau
      </router-link>
    </div>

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
    
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="form-label">Rechercher</label>
            <div class="relative">
              <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Nom, email..."
                class="pl-10 form-input"
              />
            </div>
          </div>
          
          <div>
            <label class="form-label">Rôle</label>
            <select v-model="roleFilter" class="form-input">
              <option value="">Tous les rôles</option>
              <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>
          
          <div>
            <label class="form-label">Statut</label>
            <select v-model="statusFilter" class="form-input">
              <option value="">Tous</option>
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des utilisateurs ({{ filteredUsers.length }})
        </h3>
      </div>
      
      <div v-if="userStore.loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      
      <div v-else-if="filteredUsers.length === 0" class="card-body">
        <div class="text-center py-8">
          <UsersIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900">Aucun utilisateur trouvé</p>
          <p class="text-gray-500">Ajoutez votre premier utilisateur</p>
          <router-link to="/users/create" class="mt-4 btn-primary">
            Ajouter un utilisateur
          </router-link>
        </div>
      </div>
      
      <div v-else class="overflow-x-auto">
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
                Taux horaire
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
            <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="h-10 w-10 bg-primary-500 rounded-full flex items-center justify-center">
                    <span class="text-white font-medium">{{ user.name.charAt(0) }}</span>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ user.name }}</div>
                    <div class="text-sm text-gray-500">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getRoleClass(user.roles)">
                  {{ userStore.getRoleInfo(user.roles)?.name }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ user.hourly_rate ? formatCurrency(user.hourly_rate) + '/h' : 'Non défini' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                  {{ user.is_active ? 'Actif' : 'Inactif' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(user.updated_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex items-center justify-end space-x-2">
                  <router-link 
                    :to="`/users/${user.id}`"
                    class="text-primary-600 hover:text-primary-900 transition-colors"
                  >
                    Voir
                  </router-link>
                  <button
                    @click="toggleUserStatus(user)"
                    class="transition-colors"
                    :class="user.is_active ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'"
                  >
                    {{ user.is_active ? 'Désactiver' : 'Activer' }}
                  </button>
                  <button
                    @click="deleteUser(user)"
                    class="text-red-600 hover:text-red-900 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template> -->

<!-- <script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/users'
import type { User } from '../../stores/users'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  UsersIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  CalculatorIcon
} from '@heroicons/vue/24/outline'

const userStore = useUserStore()

const searchQuery = ref('')
const roleFilter = ref('')
const statusFilter = ref('')

const filteredUsers = computed(() => {
  let filtered = userStore.users
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    )
  }
  
  if (roleFilter.value) {
    filtered = filtered.filter(user => user.roles === roleFilter.value)
  }
  
  if (statusFilter.value) {
    filtered = filtered.filter(user => 
      statusFilter.value === 'active' ? user.is_active : !user.is_active
    )
  }
  
  return filtered
})

const adminCount = computed(() => 
  userStore.users.filter(u => u.roles === 'admin').length
)

const accountantCount = computed(() => 
  userStore.users.filter(u => u.roles === 'accountant').length
)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const getRoleClass = (role: string) => {
  const classes = {
    admin: 'bg-purple-100 text-purple-800',
    user: 'bg-blue-100 text-blue-800',
    accountant: 'bg-green-100 text-green-800',
    client: 'bg-gray-100 text-gray-800'
  }
  return classes[role as keyof typeof classes] || classes.user
}

const toggleUserStatus = async (user: User) => {
  const action = user.is_active ? 'désactiver' : 'activer'
  if (confirm(`Êtes-vous sûr de vouloir ${action} l'utilisateur "${user.name}" ?`)) {
    await userStore.updateUser(user.id, { is_active: !user.is_active })
  }
}

const deleteUser = async (user: User) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.name}" ? Cette action est irréversible.`)) {
    await userStore.deleteUser(user.id)
  }
}

onMounted(() => {
  userStore.fetchUsers()
})
</script> -->

<template>
  <div class="space-y-6">
    <UsersHeader />
    <UsersStats />
    <UsersFilters v-model:search-query="searchQuery" v-model:role-filter="roleFilter" v-model:status-filter="statusFilter" />
    <UsersList v-if="!userStore.loading && filteredUsers.length > 0" :users="filteredUsers" @toggle-user-status="toggleUserStatus" @delete-user="deleteUser" />
    <div v-if="userStore.loading" class="card-body">
      <div class="flex items-center justify-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600">Chargement...</span>
      </div>
    </div>
    <div v-else-if="filteredUsers.length === 0" class="card">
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
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/users'
import UsersHeader from '../../components/users/UsersHeader.vue'
import UsersStats from '../../components/users/UsersStats.vue'
import UsersFilters from '../../components/users/UsersFilters.vue'
import UsersList from '../../components/users/UsersList.vue'
import type { User } from '../../stores/users'

const userStore = useUserStore()

const searchQuery = ref('')
const roleFilter = ref('')
const statusFilter = ref('')

const filteredUsers = computed(() => {
  let filtered = userStore.users // Utiliser directement le tableau

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    )
  }
  
  if (roleFilter.value) {
    filtered = filtered.filter(user => user.roles === roleFilter.value)
  }
  
  if (statusFilter.value) {
    filtered = filtered.filter(user => 
      statusFilter.value === 'active' ? user.is_active : !user.is_active
    )
  }
  
  return filtered
})

const adminCount = computed(() => 
  userStore.users.filter(u => u.roles === 'admin').length
)

const accountantCount = computed(() => 
  userStore.users.filter(u => u.roles === 'accountant').length
)

const toggleUserStatus = async (user: User) => {
  const action = user.is_active ? 'désactiver' : 'activer'
  if (confirm(`Êtes-vous sûr de vouloir ${action} l'utilisateur "${user.name}" ?`)) {
    await userStore.updateUser(user.id, { is_active: !user.is_active })
  }
}

const deleteUser = async (user: User) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.name}" ? Cette action est irréversible.`)) {
    await userStore.deleteUser(user.id)
  }
}

onMounted(() => {
  userStore.fetchUsers()
})
</script>

