/* import { defineStore } from 'pinia'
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
  const error = ref<{ message: string; status?: number } | null>(null)
  const currentPage = ref(1)
  const perPage = ref(10)
  const totalCollaborators = ref(0)

  // Computed properties
  const activeCollaborators = computed(() =>
    collaborators.value.filter(c => c.status === 'active')
  )

  const pendingInvitations = computed(() =>
    collaborators.value.filter(c => c.status === 'pending')
  )

  const totalCollab = computed(() => totalCollaborators.value)

  // Company methods
  const fetchCompany = async (id: number): Promise<CompanyDetail | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/company/${id}`)
      company.value = response.data
      return response.data
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors du chargement de l\'entreprise',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const updateCompany = async (id: number, companyData: Partial<CompanyDetail> & { logo?: File }): Promise<CompanyDetail | null> => {
    try {
      loading.value = true
      error.value = null
      const formData = new FormData()
      Object.entries(companyData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value instanceof File ? value : value.toString())
        }
      })

      const response = await api.put(`/companies/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      if (company.value?.id === id) company.value = response.data
      return response.data
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors de la mise à jour de l\'entreprise',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteCompany = async (id: number): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/companies/${id}`)
      if (company.value?.id === id) company.value = null
      return true
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors de la suppression de l\'entreprise',
        status: err.response?.status,
      }
      return false
    } finally {
      loading.value = false
    }
  }

  const fetchCollaborators = async (page?: number, perPage?: number): Promise<{ data: Collaborator[]; total: number } | null> => {
    try {
      loading.value = true
      error.value = null
      if (page !== undefined) currentPage.value = page
      if (perPage !== undefined) perPage.value = perPage
      const response = await api.get('/collaborators', {
        params: { page: currentPage.value, per_page: perPage.value },
      })
      collaborators.value = response.data.data
      totalCollaborators.value = response.data.total
      return { data: response.data.data, total: response.data.total }
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors du chargement des collaborateurs',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const showCollaborator = async (id: number): Promise<Collaborator | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/collaborators/${id}`)
      const collaborator = response.data
      const index = collaborators.value.findIndex(c => c.id === id)
      if (index !== -1) collaborators.value[index] = collaborator
      else collaborators.value.push(collaborator)
      return collaborator
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors du chargement du collaborateur',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const updateCollaborator = async (id: number, data: Partial<Collaborator>): Promise<Collaborator | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/collaborators/${id}`, data)
      const collaborator = response.data
      const index = collaborators.value.findIndex(c => c.id === id)
      if (index !== -1) collaborators.value[index] = { ...collaborators.value[index], ...collaborator }
      return collaborator
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors de la mise à jour du collaborateur',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const toggleCollaboratorStatus = async (id: number): Promise<Collaborator | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/collaborators/${id}/toggle-status`)
      const collaborator = response.data
      const index = collaborators.value.findIndex(c => c.id === id)
      if (index !== -1) collaborators.value[index] = collaborator
      return collaborator
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors du changement de statut',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const inviteCollaborator = async (invitationData: InvitationData): Promise<{ collaborator: Collaborator } | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/invite-collaborator', invitationData)
      const collaborator = response.data.collaborator
      collaborators.value.push(collaborator)
      return response.data
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors de l\'envoi de l\'invitation',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const resendInvitation = async (collaboratorId: number): Promise<any> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/collaborators/${collaboratorId}/resend-invitation`)
      return response.data
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors du renvoi de l\'invitation',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const removeCollaborator = async (collaboratorId: number): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/collaborators/${collaboratorId}`)
      collaborators.value = collaborators.value.filter(c => c.id !== collaboratorId)
      return true
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors de la suppression du collaborateur',
        status: err.response?.status,
      }
      return false
    } finally {
      loading.value = false
    }
  }

  const updateCollaboratorRole = async (collaboratorId: number, role: string, permissions: string[]): Promise<Collaborator | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/collaborators/${collaboratorId}/role`, { role, permissions })
      const collaborator = response.data
      const index = collaborators.value.findIndex(c => c.id === collaboratorId)
      if (index !== -1) collaborators.value[index] = { ...collaborators.value[index], role, permissions }
      return collaborator
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors de la mise à jour du rôle',
        status: err.response?.status,
      }
      return null
    } finally {
      loading.value = false
    }
  }

  const fetchCollaboratorStats = async (): Promise<{ total: number; active: number; pending: number; inactive: number } | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/collaborators/stats')
      return response.data
    } catch (err: any) {
      error.value = {
        message: err.response?.data?.message || 'Erreur lors du chargement des statistiques',
        status: err.response?.status,
      }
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
    totalCollab,
    currentPage,
    perPage,
    totalCollaborators,
    fetchCompany,
    updateCompany,
    deleteCompany,
    fetchCollaborators,
    showCollaborator,
    updateCollaborator,
    toggleCollaboratorStatus,
    inviteCollaborator,
    resendInvitation,
    removeCollaborator,
    updateCollaboratorRole,
    fetchCollaboratorStats,
  }
}) */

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
    const error = ref<{ message: string; status?: number } | null>(null)
    const currentPage = ref(1)
    const perPage = ref(10)
    const totalCollaborators = ref(0)

    // Computed properties
    const activeCollaborators = computed(() =>
      collaborators.value.filter(c => c.status === 'active')
    )

    const pendingInvitations = computed(() =>
      collaborators.value.filter(c => c.status === 'pending')
    )

    const totalCollab = computed(() => totalCollaborators.value)

    // Company methods
    const fetchCompany = async (id: number): Promise<CompanyDetail | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.get(`/company/${id}`)
        company.value = response.data
        return response.data
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors du chargement de l\'entreprise',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const updateCompany = async (id: number, companyData: Partial<CompanyDetail> & { logo?: File | undefined }): Promise<CompanyDetail | null> => {
      try {
        loading.value = true
        error.value = null
        const formData = new FormData()
        Object.entries(companyData).forEach(([key, value]) => {
          if (value !== undefined) { // Vérifie undefined au lieu de null
            formData.append(key, value instanceof File ? value : value.toString())
          }
        })

        const response = await api.put(`/companies/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        if (company.value?.id === id) company.value = response.data
        return response.data
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors de la mise à jour de l\'entreprise',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const deleteCompany = async (id: number): Promise<boolean> => {
      try {
        loading.value = true
        error.value = null
        await api.delete(`/companies/${id}`)
        if (company.value?.id === id) company.value = null
        return true
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors de la suppression de l\'entreprise',
          status: err.response?.status,
        }
        return false
      } finally {
        loading.value = false
      }
    }

    const fetchCollaborators = async (page?: number): Promise<{ data: Collaborator[]; total: number } | null> => {
      try {
        loading.value = true
        error.value = null
        if (page !== undefined) currentPage.value = page
        const response = await api.get('/collaborators', {
          params: { page: currentPage.value, per_page: perPage.value },
        })
        collaborators.value = response.data.data
        totalCollaborators.value = response.data.total
        return { data: response.data.data, total: response.data.total }
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors du chargement des collaborateurs',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const showCollaborator = async (id: number): Promise<Collaborator | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.get(`/collaborators/${id}`)
        const collaborator = response.data
        const index = collaborators.value.findIndex(c => c.id === id)
        if (index !== -1) collaborators.value[index] = collaborator
        else collaborators.value.push(collaborator)
        return collaborator
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors du chargement du collaborateur',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const updateCollaborator = async (id: number, data: Partial<Collaborator>): Promise<Collaborator | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.put(`/collaborators/${id}`, data)
        const collaborator = response.data
        const index = collaborators.value.findIndex(c => c.id === id)
        if (index !== -1) collaborators.value[index] = { ...collaborators.value[index], ...collaborator }
        return collaborator
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors de la mise à jour du collaborateur',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const toggleCollaboratorStatus = async (id: number): Promise<Collaborator | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.post(`/collaborators/${id}/toggle-status`)
        const collaborator = response.data
        const index = collaborators.value.findIndex(c => c.id === id)
        if (index !== -1) collaborators.value[index] = collaborator
        return collaborator
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors du changement de statut',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const inviteCollaborator = async (invitationData: InvitationData): Promise<{ collaborator: Collaborator } | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.post('/invite-collaborator', invitationData)
        const collaborator = response.data.collaborator
        collaborators.value.push(collaborator)
        return response.data
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors de l\'envoi de l\'invitation',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const resendInvitation = async (collaboratorId: number): Promise<any> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.post(`/collaborators/${collaboratorId}/resend-invitation`)
        return response.data
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors du renvoi de l\'invitation',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const removeCollaborator = async (collaboratorId: number): Promise<boolean> => {
      try {
        loading.value = true
        error.value = null
        await api.delete(`/collaborators/${collaboratorId}`)
        collaborators.value = collaborators.value.filter(c => c.id !== collaboratorId)
        return true
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors de la suppression du collaborateur',
          status: err.response?.status,
        }
        return false
      } finally {
        loading.value = false
      }
    }

    const updateCollaboratorRole = async (collaboratorId: number, role: string, permissions: string[]): Promise<Collaborator | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.put(`/collaborators/${collaboratorId}/role`, { role, permissions })
        const collaborator = response.data
        const index = collaborators.value.findIndex(c => c.id === collaboratorId)
        if (index !== -1) collaborators.value[index] = { ...collaborators.value[index], role, permissions }
        return collaborator
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors de la mise à jour du rôle',
          status: err.response?.status,
        }
        return null
      } finally {
        loading.value = false
      }
    }

    const fetchCollaboratorStats = async (): Promise<{ total: number; active: number; pending: number; inactive: number } | null> => {
      try {
        loading.value = true
        error.value = null
        const response = await api.get('/collaborators/stats')
        return response.data
      } catch (err: any) {
        error.value = {
          message: err.response?.data?.message || 'Erreur lors du chargement des statistiques',
          status: err.response?.status,
        }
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
      totalCollab,
      currentPage,
      perPage,
      totalCollaborators,
      fetchCompany,
      updateCompany,
      deleteCompany,
      fetchCollaborators,
      showCollaborator,
      updateCollaborator,
      toggleCollaboratorStatus,
      inviteCollaborator,
      resendInvitation,
      removeCollaborator,
      updateCollaboratorRole,
      fetchCollaboratorStats,
    }
  })
