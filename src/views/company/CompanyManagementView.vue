<template>
    <div class="space-y-6">
      <!-- Header -->
      <CompanyManagementHeader />

      <!-- Company Information -->
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Informations de l'entreprise</h3>
            <button @click="editMode = !editMode" class="btn-secondary">
              <PencilIcon class="h-5 w-5 mr-2" />
              {{ editMode ? 'Annuler' : 'Modifier' }}
            </button>
          </div>
        </div>

        <div class="card-body">
          <form v-if="editMode" @submit.prevent="handleUpdateCompany" class="space-y-6">
            <!-- Company Logo -->
            <div class="flex items-center space-x-6">
              <div class="flex-shrink-0">
                <div class="h-20 w-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  <img v-if="logoPreview || company?.logo_path"
                       :src="logoPreview || company?.logo_path"
                       alt="Logo"
                       class="h-full w-full object-cover" />
                  <BuildingOfficeIcon v-else class="h-8 w-8 text-gray-400" />
                </div>
              </div>
              <div>
                <label class="btn-secondary cursor-pointer">
                  <PhotoIcon class="h-5 w-5 mr-2" />
                  Changer le logo
                  <input type="file" @change="handleLogoUpload" accept="image/*" class="hidden" />
                </label>
                <p class="text-sm text-gray-500 mt-1">PNG, JPG jusqu'à 2MB</p>
              </div>
            </div>

            <!-- Basic Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="form-label">Nom de l'entreprise *</label>
                <input v-model="editForm.company_name" type="text" required class="form-input" />
              </div>

              <div>
                <label class="form-label">Secteur d'activité</label>
                <Select2
                  v-model="editForm.industry"
                  :options="industries"
                  placeholder="Sélectionnez votre secteur"
                  searchable
                />
              </div>
            </div>

            <!-- Contact Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="form-label">Prénom du contact *</label>
                <input v-model="editForm.contact_first_name" type="text" required class="form-input" />
              </div>

              <div>
                <label class="form-label">Nom du contact *</label>
                <input v-model="editForm.contact_last_name" type="text" required class="form-input" />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="form-label">Téléphone *</label>
                <input v-model="editForm.phone" type="tel" required class="form-input" />
              </div>

              <div>
                <label class="form-label">Email de facturation</label>
                <input v-model="editForm.billing_email" type="email" class="form-input" />
              </div>
            </div>

            <!-- Address -->
            <div>
              <label class="form-label">Adresse *</label>
              <textarea v-model="editForm.address" required rows="3" class="form-input"></textarea>
            </div>

            <!-- Legal Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="form-label">Statut juridique</label>
                <Select2
                  v-model="editForm.legal_status"
                  :options="legalStatuses"
                  placeholder="Statut de l'entreprise"
                />
              </div>

              <div>
                <label class="form-label">Numéro d'enregistrement</label>
                <input v-model="editForm.registration_number" type="text" class="form-input" />
              </div>
            </div>

            <!-- Tax Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="form-label">Numéro TPS/GST</label>
                <input v-model="editForm.gst_number" type="text" class="form-input" maxlength="15" />
              </div>

              <div>
                <label class="form-label">Numéro TVQ/QST</label>
                <input v-model="editForm.qst_number" type="text" class="form-input" maxlength="15" />
              </div>
            </div>

            <!-- Additional Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="form-label">Site web</label>
                <input v-model="editForm.website" type="url" class="form-input" />
              </div>

              <div>
                <label class="form-label">Nombre d'employés</label>
                <input v-model.number="editForm.employee_count" type="number" min="0" class="form-input" />
              </div>
            </div>

            <div>
              <label class="form-label">Notes</label>
              <textarea v-model="editForm.notes" rows="3" class="form-input" placeholder="Notes additionnelles..."></textarea>
            </div>

            <div class="flex items-center space-x-4 pt-4">
              <button type="submit" :disabled="companyStore.loading" class="btn-primary">
                <span v-if="companyStore.loading">Sauvegarde...</span>
                <span v-else>Sauvegarder</span>
              </button>
              <button type="button" @click="editMode = false" class="btn-secondary">Annuler</button>
            </div>
          </form>

          <!-- Display Mode -->
          <div v-else class="space-y-6">
            <!-- Company Header -->
            <div class="flex items-center space-x-6">
              <div class="h-20 w-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                <img v-if="company?.logo_path"
                     :src="company.logo_path"
                     alt="Logo"
                     class="h-full w-full object-cover" />
                <BuildingOfficeIcon v-else class="h-8 w-8 text-gray-400" />
              </div>
              <div>
                <h2 class="text-2xl font-bold text-gray-900">{{ company?.company_name }}</h2>
                <p class="text-gray-600">{{ company?.industry || 'Secteur non spécifié' }}</p>
              </div>
            </div>

            <!-- Company Details Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <dt class="text-sm font-medium text-gray-500">Contact principal</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ company?.contact_first_name }} {{ company?.contact_last_name }}
                </dd>
              </div>

              <div>
                <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ company?.phone }}</dd>
              </div>

              <div>
                <dt class="text-sm font-medium text-gray-500">Email de facturation</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ company?.billing_email || 'Non défini' }}</dd>
              </div>

              <div>
                <dt class="text-sm font-medium text-gray-500">Statut juridique</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ company?.legal_status || 'Non défini' }}</dd>
              </div>

              <div>
                <dt class="text-sm font-medium text-gray-500">Numéro TPS/GST</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ company?.gst_number || 'Non défini' }}</dd>
              </div>

              <div>
                <dt class="text-sm font-medium text-gray-500">Numéro TVQ/QST</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ company?.qst_number || 'Non défini' }}</dd>
              </div>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500">Adresse</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ company?.address }}</dd>
            </div>

            <div v-if="company?.notes">
              <dt class="text-sm font-medium text-gray-500">Notes</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ company.notes }}</dd>
            </div>
          </div>
        </div>
      </div>

      <!-- Collaborators Management -->
      <div class="card">
        <div class="card-header">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Gestion des collaborateurs</h3>
            <button @click="showInviteModal = true" class="btn-primary">
              <UserPlusIcon class="h-5 w-5 mr-2" />
              Inviter un collaborateur
            </button>
          </div>
        </div>

        <div class="card-body">
          <!-- Stats -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div class="bg-blue-50 p-4 rounded-lg">
              <div class="flex items-center">
                <UsersIcon class="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p class="text-sm font-medium text-blue-600">Total collaborateurs</p>
                  <p class="text-2xl font-bold text-blue-900">{{ companyStore.totalCollaborators }}</p>
                </div>
              </div>
            </div>

            <div class="bg-green-50 p-4 rounded-lg">
              <div class="flex items-center">
                <CheckCircleIcon class="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p class="text-sm font-medium text-green-600">Actifs</p>
                  <p class="text-2xl font-bold text-green-900">{{ companyStore.activeCollaborators.length }}</p>
                </div>
              </div>
            </div>

            <div class="bg-yellow-50 p-4 rounded-lg">
              <div class="flex items-center">
                <ClockIcon class="h-8 w-8 text-yellow-600 mr-3" />
                <div>
                  <p class="text-sm font-medium text-yellow-600">Invitations en attente</p>
                  <p class="text-2xl font-bold text-yellow-900">{{ companyStore.pendingInvitations.length }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Collaborators Table -->
          <DataTable
            :data="companyStore.collaborators"
            :columns="collaboratorColumns"
            :loading="companyStore.loading"
            searchable
            :actions="collaboratorActions"
          />
        </div>
      </div>

      <!-- Invite Collaborator Modal -->
      <div v-if="showInviteModal" class="fixed inset-0 z-50 overflow-y-auto">
        <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showInviteModal = false"></div>

          <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                    Inviter un collaborateur
                  </h3>

                  <form @submit.prevent="handleInviteCollaborator" class="space-y-4">
                    <div>
                      <label class="form-label">Adresse email *</label>
                      <input
                        v-model="inviteForm.email"
                        type="email"
                        required
                        class="form-input"
                        :class="{ 'border-red-500': inviteErrors.email }"
                        placeholder="collaborateur@email.com"
                      />
                      <p v-if="inviteErrors.email" class="mt-1 text-sm text-red-600">{{ inviteErrors.email }}</p>
                    </div>

                    <div>
                      <label class="form-label">Rôle</label>
                      <Select2
                        v-model="inviteForm.role"
                        :options="roleOptions"
                        placeholder="Sélectionnez un rôle"
                      />
                    </div>

                    <div>
                      <label class="form-label">Message personnalisé (optionnel)</label>
                      <textarea
                        v-model="inviteForm.message"
                        rows="3"
                        class="form-input"
                        placeholder="Message d'invitation personnalisé..."
                      ></textarea>
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                @click="handleInviteCollaborator"
                :disabled="companyStore.loading"
                class="btn-primary mr-3"
              >
                <span v-if="companyStore.loading">Envoi...</span>
                <span v-else>Envoyer l'invitation</span>
              </button>
              <button
                type="button"
                @click="showInviteModal = false"
                class="btn-secondary"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Error/Success Messages -->
      <div v-if="companyStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ companyStore.error }}</p>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, reactive, onMounted, computed } from 'vue'
  import { useCompanyStore } from '../../stores/company'
  import { useAuthStore } from '../../stores/auth'
  import Select2 from '../../components/ui/Select2.vue'
  import DataTable from '../../components/ui/DataTable.vue'
  import CompanyManagementHeader from '../../components/company/CompanyHeader.vue'
  import {
    PencilIcon,
    BuildingOfficeIcon,
    PhotoIcon,
    UserPlusIcon,
    UsersIcon,
    CheckCircleIcon,
    ClockIcon,
    TrashIcon,
    ArrowPathIcon,
    EyeIcon
  } from '@heroicons/vue/24/outline'

  const companyStore = useCompanyStore()
  const authStore = useAuthStore()

  const editMode = ref(false)
  const showInviteModal = ref(false)
  const logoPreview = ref<string | null>(null)

  const editForm = reactive({
    company_name: '',
    contact_first_name: '',
    contact_last_name: '',
    address: '',
    phone: '',
    gst_number: '',
    qst_number: '',
    website: '',
    billing_email: '',
    legal_status: '',
    registration_number: '',
    industry: '',
    employee_count: 0,
    notes: '',
    logo: null as File | null
  })

  const inviteForm = reactive({
    email: '',
    role: 'user',
    message: ''
  })

  const inviteErrors = ref<{[key: string]: string}>({})

  const company = computed(() => companyStore.company)

  // Options data
  const industries = [
    { value: 'technology', label: 'Technologie', icon: '💻' },
    { value: 'consulting', label: 'Conseil', icon: '🎯' },
    { value: 'finance', label: 'Finance', icon: '💰' },
    { value: 'healthcare', label: 'Santé', icon: '🏥' },
    { value: 'education', label: 'Éducation', icon: '🎓' },
    { value: 'retail', label: 'Commerce de détail', icon: '🛍️' },
    { value: 'manufacturing', label: 'Fabrication', icon: '🏭' },
    { value: 'construction', label: 'Construction', icon: '🏗️' },
    { value: 'real_estate', label: 'Immobilier', icon: '🏠' },
    { value: 'marketing', label: 'Marketing', icon: '📈' },
    { value: 'legal', label: 'Juridique', icon: '⚖️' },
    { value: 'other', label: 'Autre', icon: '📋' }
  ]

  const legalStatuses = [
    { value: 'sole_proprietorship', label: 'Entreprise individuelle' },
    { value: 'partnership', label: 'Société de personnes' },
    { value: 'corporation', label: 'Corporation' },
    { value: 'cooperative', label: 'Coopérative' },
    { value: 'non_profit', label: 'Organisme sans but lucratif' },
    { value: 'other', label: 'Autre' }
  ]

  const roleOptions = [
    { value: 'admin', label: 'Administrateur', description: 'Accès complet' },
    { value: 'manager', label: 'Gestionnaire', description: 'Gestion d\'équipe' },
    { value: 'user', label: 'Utilisateur', description: 'Accès standard' },
    { value: 'accountant', label: 'Comptable', description: 'Accès financier' }
  ]

  // DataTable columns for collaborators
  const collaboratorColumns = [
    {
      key: 'name',
      label: 'Nom',
      type: 'text',
      sortable: true,
      render: (value: string, row: any) => ({
        template: 'user',
        data: {
          name: value,
          email: row.email,
          avatar: row.avatar,
          status: row.status
        }
      })
    },
    {
      key: 'role',
      label: 'Rôle',
      type: 'badge',
      sortable: true,
      render: (value: string) => ({
        text: getRoleLabel(value),
        class: getRoleClass(value)
      })
    },
    {
      key: 'status',
      label: 'Statut',
      type: 'badge',
      sortable: true,
      render: (value: string) => ({
        text: getStatusLabel(value),
        class: getStatusClass(value)
      })
    },
    {
      key: 'last_login',
      label: 'Dernière connexion',
      type: 'date',
      sortable: true
    }
  ]

  const collaboratorActions = [
    {
      label: 'Voir',
      icon: EyeIcon,
      action: (row: any) => viewCollaborator(row),
      condition: (row: any) => true
    },
    {
      label: 'Renvoyer invitation',
      icon: ArrowPathIcon,
      action: (row: any) => resendInvitation(row),
      condition: (row: any) => row.status === 'pending'
    },
    {
      label: 'Supprimer',
      icon: TrashIcon,
      action: (row: any) => removeCollaborator(row),
      condition: (row: any) => true,
      class: 'text-red-600 hover:text-red-900'
    }
  ]

  // Methods
  const handleLogoUpload = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]

    if (file) {
      editForm.logo = file

      const reader = new FileReader()
      reader.onload = (e) => {
        logoPreview.value = e.target?.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUpdateCompany = async () => {
    if (!company.value) return

    const updated = await companyStore.updateCompany(company.value.id, editForm)
    if (updated) {
      editMode.value = false
      logoPreview.value = null
    }
  }

  const handleInviteCollaborator = async () => {
    inviteErrors.value = {}

    if (!inviteForm.email) {
      inviteErrors.value.email = 'L\'email est requis'
      return
    }

    const result = await companyStore.inviteCollaborator(inviteForm)
    if (result) {
      showInviteModal.value = false
      Object.assign(inviteForm, {
        email: '',
        role: 'user',
        message: ''
      })
    }
  }

  const viewCollaborator = (collaborator: any) => {
    // Navigate to collaborator detail view
    console.log('View collaborator:', collaborator)
  }

  const resendInvitation = async (collaborator: any) => {
    if (confirm(`Renvoyer l'invitation à ${collaborator.email} ?`)) {
      await companyStore.resendInvitation(collaborator.id)
    }
  }

  const removeCollaborator = async (collaborator: any) => {
    if (confirm(`Supprimer ${collaborator.name} de l'entreprise ?`)) {
      await companyStore.removeCollaborator(collaborator.id)
    }
  }

  const getRoleLabel = (role: string) => {
    const labels = {
      admin: 'Administrateur',
      manager: 'Gestionnaire',
      user: 'Utilisateur',
      accountant: 'Comptable'
    }
    return labels[role as keyof typeof labels] || role
  }

  const getRoleClass = (role: string) => {
    const classes = {
      admin: 'bg-purple-100 text-purple-800',
      manager: 'bg-blue-100 text-blue-800',
      user: 'bg-green-100 text-green-800',
      accountant: 'bg-yellow-100 text-yellow-800'
    }
    return classes[role as keyof typeof classes] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      active: 'Actif',
      pending: 'En attente',
      inactive: 'Inactif'
    }
    return labels[status as keyof typeof labels] || status
  }

  const getStatusClass = (status: string) => {
    const classes = {
      active: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      inactive: 'bg-red-100 text-red-800'
    }
    return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
  }

  onMounted(async () => {
    // Fetch company details (assuming company ID is 1 or from auth)
    const companyId = 1 // This should come from auth store or route
    await Promise.all([
      companyStore.fetchCompany(companyId),
      companyStore.fetchAllCollaborators()
    ])

    // Populate edit form with current company data
    if (company.value) {
      Object.assign(editForm, {
        company_name: company.value.company_name,
        contact_first_name: company.value.contact_first_name,
        contact_last_name: company.value.contact_last_name,
        address: company.value.address,
        phone: company.value.phone,
        gst_number: company.value.gst_number || '',
        qst_number: company.value.qst_number || '',
        website: company.value.website || '',
        billing_email: company.value.billing_email || '',
        legal_status: company.value.legal_status || '',
        registration_number: company.value.registration_number || '',
        industry: company.value.industry || '',
        employee_count: company.value.employee_count || 0,
        notes: company.value.notes || ''
      })
    }
  })
  </script>