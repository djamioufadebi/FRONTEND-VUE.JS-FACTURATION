import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface CompanyDetail {
  id: number
  company_name: string
  contact_first_name: string
  contact_last_name: string
  address: string
  phone: string
  gst_number?: string
  qst_number?: string
  logo_path?: string
  website?: string
  country_code?: string
  tax_id?: string
  currency_code?: string
  language_code?: string
  legal_status?: string
  registration_number?: string
  billing_email?: string
  created_by: number
  updated_by: number
  status: string
  notes?: string
  time_zone?: string
  manager_id?: number
  founded_at?: string
  employee_count?: number
  industry?: string
  vat_number?: string
  parent_company_id?: number
}

export interface Collaborator {
  id: number
  name: string
  email: string
  role: string
  status: 'active' | 'pending' | 'inactive'
  invited_at?: string
  joined_at?: string
  last_login?: string
  permissions: string[]
  avatar?: string
  phone?: string
  position?: string
  department?: string
  hourly_rate?: number
}

export interface InvitationData {
  email: string
  role?: string
  permissions?: string[]
  message?: string
}

export const useCompanyStore = defineStore('company', () => {
  const company = ref<CompanyDetail | null>(null)
  const collaborators = ref<Collaborator[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activeCollaborators = computed(() =>
    collaborators.value.filter(c => c.status === 'active')
  )

  const pendingInvitations = computed(() =>
    collaborators.value.filter(c => c.status === 'pending')
  )

  const totalCollaborators = computed(() => collaborators.value.length)

  // Company methods
  const fetchCompany = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/company/${id}`)
      company.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de l\'entreprise'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateCompany = async (id: number, companyData: Partial<CompanyDetail> & { logo?: File }) => {
    try {
      loading.value = true
      error.value = null

      const formData = new FormData()
      Object.entries(companyData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === 'logo' && value instanceof File) {
            formData.append('logo', value)
          } else {
            formData.append(key, value.toString())
          }
        }
      })

      const response = await api.put(`/companies/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      company.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'entreprise'
      return null
    } finally {
      loading.value = false
    }
  }

  // Collaborators methods
  const fetchCollaborators = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/collaborators')
      collaborators.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des collaborateurs'
      return null
    } finally {
      loading.value = false
    }
  }

  const fetchAllCollaborators = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/all-collaborators')
      collaborators.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de tous les collaborateurs'
      return null
    } finally {
      loading.value = false
    }
  }

  const inviteCollaborator = async (invitationData: InvitationData) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/invite-collaborator', invitationData)

      // Add the new invitation to the list
      collaborators.value.push(response.data.collaborator)

      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi de l\'invitation'
      return null
    } finally {
      loading.value = false
    }
  }

  const resendInvitation = async (collaboratorId: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/collaborators/${collaboratorId}/resend-invitation`)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du renvoi de l\'invitation'
      return null
    } finally {
      loading.value = false
    }
  }

  const removeCollaborator = async (collaboratorId: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/collaborators/${collaboratorId}`)

      // Remove from local list
      collaborators.value = collaborators.value.filter(c => c.id !== collaboratorId)

      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression du collaborateur'
      return false
    } finally {
      loading.value = false
    }
  }

  const updateCollaboratorRole = async (collaboratorId: number, role: string, permissions: string[]) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/collaborators/${collaboratorId}/role`, {
        role,
        permissions
      })

      // Update local list
      const index = collaborators.value.findIndex(c => c.id === collaboratorId)
      if (index !== -1) {
        collaborators.value[index] = { ...collaborators.value[index], role, permissions }
      }

      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour du rôle'
      return null
    } finally {
      loading.value = false
    }
  }

  return {
    company,
    collaborators,
    loading,
    error,
    activeCollaborators,
    pendingInvitations,
    totalCollaborators,
    fetchCompany,
    updateCompany,
    fetchCollaborators,
    fetchAllCollaborators,
    inviteCollaborator,
    resendInvitation,
    removeCollaborator,
    updateCollaboratorRole
  }
})