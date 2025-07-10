<template>
    <div class="max-w-2xl space-y-6">
        <!-- Profil utilisateur -->
        <div class="card">
            <div class="card-header">
                <h3 class="text-lg font-medium text-gray-900">Profil utilisateur</h3>
            </div>
            <div class="card-body space-y-4">
            <div>
                <label class="form-label">Nom</label>
                <input v-model="profileForm.first_name" type="text" class="form-input" readonly />
            </div>
            <div>
                <label class="form-label">Prénom(s)</label>
                <input v-model="profileForm.last_name" type="text" class="form-input" readonly />
            </div>
            <div>
                <label class="form-label">Email</label>
                <input v-model="profileForm.email" type="email" class="form-input" readonly />
            </div>
            <div>
                <button class="btn-primary" @click="saveProfile" :disabled="isSaving">
                Sauvegarder
                </button>
                <span v-if="saveProfileMessage" class="ml-2 text-sm text-green-600">{{ saveProfileMessage }}</span>
                <span v-if="authStore.error" class="ml-2 text-sm text-red-600">{{ authStore.error }}</span>
            </div>
            </div>
        </div>

      <!-- Company Settings -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations de l'entreprise</h3>
        </div>
        <div class="card-body space-y-4">
          <div>
            <label class="form-label">Nom de l'entreprise</label>
            <input v-model="companyForm.company_name" type="text" class="form-input" placeholder="Votre entreprise" />
          </div>
          <div>
            <button class="btn-primary" @click="saveCompany" :disabled="isSaving">
              Sauvegarder les informations
            </button>
            <span v-if="saveCompanyMessage" class="ml-2 text-sm text-green-600">{{ saveCompanyMessage }}</span>
            <p class="text-sm text-gray-500 mt-2">Configuration de l'entreprise sera disponible dans une prochaine version</p>
          </div>
        </div>
      </div>

      <!-- Tax Settings -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Configuration des taxes</h3>
        </div>
        <div class="card-body space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="form-label">TPS (%)</label>
              <input v-model.number="taxForm.tps" type="number" min="0" step="0.01" class="form-input" />
            </div>
            <div>
              <label class="form-label">TVQ (%)</label>
              <input v-model.number="taxForm.tvq" type="number" min="0" step="0.001" class="form-input" />
            </div>
          </div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span class="text-sm font-medium text-gray-700">Taux total:</span>
            <span class="text-sm font-bold text-gray-900">{{ totalTaxRate }}%</span>
          </div>
          <div>
            <button class="btn-primary" @click="saveTaxSettings" :disabled="isSaving">
              Sauvegarder les taux
            </button>
            <span v-if="saveTaxMessage" class="ml-2 text-sm text-green-600">{{ saveTaxMessage }}</span>
            <p class="text-sm text-gray-500 mt-2">Configuration des taxes sera disponible dans le Sprint 3</p>
          </div>
        </div>
      </div>

      <!-- Notification Settings -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Notifications</h3>
        </div>
        <div class="card-body space-y-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-700">Notifications par email</span>
              <input v-model="notificationForm.email" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" disabled />
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-700">Rappels de factures échues</span>
              <input v-model="notificationForm.overdue_reminders" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" disabled />
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-700">Rapports mensuels</span>
              <input v-model="notificationForm.monthly_reports" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" disabled />
            </div>
          </div>
          <div>
            <button class="btn-primary" @click="saveNotifications" :disabled="isSaving">
              Sauvegarder les préférences
            </button>
            <span v-if="saveNotificationMessage" class="ml-2 text-sm text-green-600">{{ saveNotificationMessage }}</span>
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="card border-red-200">
        <div class="card-header bg-red-50">
          <h3 class="text-lg font-medium text-red-900">Zone de danger</h3>
        </div>
        <div class="card-body">
          <p class="text-sm text-gray-600 mb-4">Les actions suivantes sont irréversibles. Procédez avec prudence.</p>
          <div class="space-y-3">
            <button class="btn-danger" @click="confirmDeleteAllData" :disabled="isDeleting">
              Supprimer toutes les données
            </button>
            <button class="btn-danger ml-3" @click="confirmDeleteAccount" :disabled="isDeleting">
              Supprimer le compte
            </button>
          </div>
          <p v-if="deleteMessage" class="mt-2 text-sm text-red-600">{{ deleteMessage }}</p>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { reactive, computed, ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '../stores/auth'

  const authStore = useAuthStore()
  const router = useRouter()

  const profileForm = reactive({
    first_name: '',
    last_name: '',
    email: '',
  })

  const companyForm = reactive({
    company_name: '',
    address: '',
    phone: '',
    email: '',
    gst_number: '',
    qst_number: '',
    billing_email: '',
    founded_at: '',
    employee_count: '',
    industry: ''
  })

  const taxForm = reactive({
    tps: 5.0,
    tvq: 9.975,
  })

  const notificationForm = reactive({
    email: true,
    overdue_reminders: true,
    monthly_reports: false,
  })

  const isSaving = ref(false)
  const isDeleting = ref(false)
  const saveProfileMessage = ref('')
  const saveCompanyMessage = ref('')
  const saveTaxMessage = ref('')
  const saveNotificationMessage = ref('')
  const deleteMessage = ref('')

  const totalTaxRate = computed(() => {
    return (taxForm.tps + taxForm.tvq).toFixed(3)
  })

  // Chargement initial des données utilisateur avec gestion d'erreur
  onMounted(async () => {
    const isAuth = await authStore.ensureAuthenticated()
    if (isAuth) {
      const user = await authStore.fetchUserProfile()
      if (user) {
        profileForm.first_name = user.first_name || ''
        profileForm.last_name = user.last_name || ''
        profileForm.email = user.email || ''
        companyForm.company_name = user.company_detail?.company_name || ''
        companyForm.address = user.company_detail?.address || ''
        companyForm.phone = user.company_detail?.phone || ''
      } else {
        saveProfileMessage.value = authStore.error || 'Impossible de charger les données de l\'utilisateur.'
        setTimeout(() => saveProfileMessage.value = '', 3000)
      }
    } else {
      saveProfileMessage.value = 'Utilisateur non authentifié. Redirection...'
      setTimeout(() => router.push('/login'), 3000)
    }
  })

  // Validation et sauvegarde du profil
  const validateProfile = () => {
    if (!profileForm.first_name) return 'Le nom est requis.'
    if (!profileForm.last_name) return 'Le prénom est requis.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) return 'Email invalide.'
    return ''
  }

  const saveProfile = async () => {
    const validationError = validateProfile()
    if (validationError) {
      saveProfileMessage.value = validationError
      setTimeout(() => saveProfileMessage.value = '', 3000)
      return
    }
    isSaving.value = true
    try {
      await authStore.updateUser({
        first_name: profileForm.first_name,
        last_name: profileForm.last_name,
        email: profileForm.email,
      })
      saveProfileMessage.value = authStore.error || 'Profil sauvegardé avec succès !'
      setTimeout(() => saveProfileMessage.value = '', 3000)
    } catch (error) {
      saveProfileMessage.value = 'Erreur lors de la sauvegarde du profil.'
    } finally {
      isSaving.value = false
    }
  }

  // Sauvegarde simulée pour les autres sections
  const saveCompany = async () => {
    isSaving.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      saveCompanyMessage.value = 'Informations sauvegardées avec succès !'
      setTimeout(() => saveCompanyMessage.value = '', 3000)
    } catch (error) {
      saveCompanyMessage.value = 'Erreur lors de la sauvegarde des informations.'
    } finally {
      isSaving.value = false
    }
  }

  const saveTaxSettings = async () => {
    isSaving.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      saveTaxMessage.value = 'Taux sauvegardés avec succès !'
      setTimeout(() => saveTaxMessage.value = '', 3000)
    } catch (error) {
      saveTaxMessage.value = 'Erreur lors de la sauvegarde des taux.'
    } finally {
      isSaving.value = false
    }
  }

  const saveNotifications = async () => {
    isSaving.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      saveNotificationMessage.value = 'Préférences sauvegardées avec succès !'
      setTimeout(() => saveNotificationMessage.value = '', 3000)
    } catch (error) {
      saveNotificationMessage.value = 'Erreur lors de la sauvegarde des préférences.'
    } finally {
      isSaving.value = false
    }
  }

  // Méthodes pour la zone de danger
  const confirmDeleteAllData = () => {
    if (confirm('Êtes-vous sûr de vouloir supprimer toutes les données ? Cette action est irréversible.')) {
      isDeleting.value = true
      deleteMessage.value = 'Suppression en cours...'
      setTimeout(() => {
        deleteMessage.value = 'Toutes les données ont été supprimées.'
        isDeleting.value = false
      }, 1000)
    }
  }

  const confirmDeleteAccount = () => {
    if (confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      isDeleting.value = true
      deleteMessage.value = 'Suppression du compte en cours...'
      setTimeout(() => {
        deleteMessage.value = 'Compte supprimé avec succès.'
        isDeleting.value = false
        router.push('/login')
      }, 1000)
    }
  }
  </script>