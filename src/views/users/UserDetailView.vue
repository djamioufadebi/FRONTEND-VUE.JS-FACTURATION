<!-- <template>

  <div v-if="userStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>
  
  <div v-else-if="user" class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">{{ user.name }}</h1>
        <p class="text-gray-600">Détails de l'utilisateur</p>
      </div>
      <div class="flex items-center space-x-4">
        <button @click="editMode = !editMode" class="btn-secondary">
          <PencilIcon class="h-5 w-5 mr-2" />
          {{ editMode ? 'Annuler' : 'Modifier' }}
        </button>
        <button 
          @click="toggleUserStatus"
          :class="user.is_active ? 'btn-danger' : 'btn-success'"
        >
          {{ user.is_active ? 'Désactiver' : 'Activer' }}
        </button>
      </div>
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations personnelles</h3>
        </div>
        <div class="card-body">
          <form v-if="editMode" @submit.prevent="handleUpdate" class="space-y-4">
            <div>
              <label class="form-label">Nom complet</label>
              <input v-model="editForm.name" type="text" class="form-input" required />
            </div>
            <div>
              <label class="form-label">Email</label>
              <input v-model="editForm.email" type="email" class="form-input" required />
            </div>
            <div>
              <label class="form-label">Téléphone</label>
              <input v-model="editForm.phone" type="tel" class="form-input" />
            </div>
            <div>
              <label class="form-label">Taux horaire (CAD)</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                <input v-model.number="editForm.hourly_rate" type="number" min="0" step="0.01" class="pl-8 form-input" />
              </div>
            </div>
            <div class="flex items-center space-x-4 pt-4">
              <button type="submit" class="btn-primary">Sauvegarder</button>
              <button type="button" @click="editMode = false" class="btn-secondary">Annuler</button>
            </div>
          </form>
          
          <div v-else class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">Email</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ user.email }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ user.phone || 'Non renseigné' }}</dd>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">Taux horaire</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ user.hourly_rate ? formatCurrency(user.hourly_rate) + '/h' : 'Non défini' }}
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Statut</dt>
                <dd class="mt-1">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                    {{ user.is_active ? 'Actif' : 'Inactif' }}
                  </span>
                </dd>
              </div>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Créé le</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(user.created_at) }}</dd>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Rôle et permissions</h3>
        </div>
        <div class="card-body">
          <div class="space-y-4">
            <div>
              <dt class="text-sm font-medium text-gray-500">Rôle</dt>
              <dd class="mt-1">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getRoleClass(user.role)">
                  {{ userStore.getRoleInfo(user.role)?.name }}
                </span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Description</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ userStore.getRoleInfo(user.role)?.description }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Permissions</dt>
              <dd class="mt-1">
                <div class="flex flex-wrap gap-1">
                  <span v-for="permission in user.permissions" :key="permission" 
                        class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                    {{ permission }}
                  </span>
                </div>
              </dd>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Préférences du tableau de bord</h3>
      </div>
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <dt class="text-sm font-medium text-gray-500">Widgets actifs</dt>
            <dd class="mt-1">
              <div class="flex flex-wrap gap-1">
                <span v-for="widget in user.dashboard_preferences.widgets" :key="widget" 
                      class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                  {{ getWidgetName(widget) }}
                </span>
              </div>
            </dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Thème</dt>
            <dd class="mt-1 text-sm text-gray-900 capitalize">{{ user.dashboard_preferences.theme }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Langue</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ user.dashboard_preferences.language === 'fr' ? 'Français' : 'English' }}</dd>
          </div>
        </div>
      </div>
    </div>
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
import {
  PencilIcon
} from '@heroicons/vue/24/outline'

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

const getRoleClass = (role: string) => {
  const classes = {
    admin: 'bg-purple-100 text-purple-800',
    user: 'bg-blue-100 text-blue-800',
    accountant: 'bg-green-100 text-green-800',
    client: 'bg-gray-100 text-gray-800'
  }
  return classes[role as keyof typeof classes] || classes.user
}

const getWidgetName = (widgetId: string) => {
  const widgets = {
    stats: 'Statistiques',
    'recent-invoices': 'Factures récentes',
    'recent-expenses': 'Dépenses récentes',
    charts: 'Graphiques',
    timesheet: 'Feuille de temps',
    'quick-actions': 'Actions rapides'
  }
  return widgets[widgetId as keyof typeof widgets] || widgetId
}

const handleUpdate = async () => {
  if (!user.value) return
  
  const updated = await userStore.updateUser(user.value.id, editForm)
  if (updated) {
    editMode.value = false
  }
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
      name: userData.name,
      email: userData.email,
      phone: userData.phone || '',
      hourly_rate: userData.hourly_rate || 0
    })
  }
})
</script>

 -->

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