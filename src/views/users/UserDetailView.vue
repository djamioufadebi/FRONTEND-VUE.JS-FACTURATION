<template>
  <div v-if="userStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="user" class="space-y-6">
    <UserHeader :user="user" v-model:edit-mode="editMode" @toggle-user-status="toggleUserStatus" />
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UserInfo :user="user" :edit-mode="editMode" :edit-form="editForm" @update="handleUpdate" />
      <UserRoles :user="user" />
    </div>
    <UserPreferences :user="user" />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">Utilisateur introuvable</p>
    <router-link to="/users" class="mt-4 btn-primary">
      Retour aux utilisateurs
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/users'
import UserHeader from '../../components/users/UserHeader.vue'
import UserInfo from '../../components/users/UserInfo.vue'
import UserRoles from '../../components/users/UserRoles.vue'
import UserPreferences from '../../components/users/UserPreferences.vue'
import type { User } from '../../stores/users'
import { PencilIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const editMode = ref(false)
const editForm = reactive({
  name: '',
  email: '',
  phone: '',
  hourly_rate: 0
})

const user = computed(() => userStore.currentUser)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD'
  }).format(amount)
}

const handleUpdate = async () => {
  if (!user.value) return
  const updated = await userStore.updateUser(user.value.id, editForm)
  if (updated) editMode.value = false
}

const toggleUserStatus = async () => {
  if (!user.value) return
  const action = user.value.is_active ? 'désactiver' : 'activer'
  if (confirm(`Êtes-vous sûr de vouloir ${action} cet utilisateur ?`)) {
    await userStore.updateUser(user.value.id, { is_active: !user.value.is_active })
  }
}

onMounted(async () => {
  const userId = parseInt(route.params.id as string)
  const userData = await userStore.fetchUser(userId)
  if (userData) {
    Object.assign(editForm, {
      name: `${userData.first_name} ${userData.last_name}`,
      email: userData.email,
      phone: userData.phone || '',
      hourly_rate: userData.hourly_rate || 0
    })
  }
})
</script>