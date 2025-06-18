import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface Client {
  id: number
  name: string
  email: string
  phone?: string
  address?: string
  user_id?: number | null
  hourly_rate?: number | null
  default_weekly_working_hours?: number
  weekly_working_hours?: number
  city?: string
  postal_code?: string
  currency?: string
  country?: string
  status?: string
  type?: string
  created_at: string
  updated_at: string
}

export const useClientStore = defineStore('clients', () => {
  const clients = ref<Client[]>([])
  const currentClient = ref<Client | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const clientsCount = computed(() => clients.value.length)

  const fetchClients = async (filters: { search?: string; status?: string; date?: string; hourly_rate?: number } = {}) => {
    try {
      loading.value = true
      error.value = null
      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)
      if (filters.status) params.append('status', filters.status)
      if (filters.date) params.append('date', filters.date)
      if (filters.hourly_rate) params.append('hourly_rate', filters.hourly_rate.toString())
      const response = await api.get('/clients', { params })
      /* console.log('Réponse API /clients:', response.data) */
      if (Array.isArray(response.data.data)) {
        clients.value = response.data.data.map((client: any) => ({
          id: client.id,
          name: client.name || 'Inconnu',
          email: client.email || 'N/A',
          phone: client.phone || null,
          address: client.address || null,
          user_id: client.user_id || null,
          hourly_rate: client.hourly_rate || null,
          default_weekly_working_hours: client.default_weekly_working_hours || 0,
          weekly_working_hours: client.weekly_working_hours || 0,
          city: client.city || null,
          status: client.status || null,
          type: client.type || null,
          postal_code: client.postal_code || null,
          country: client.country || null,
          currency: client.currency || null, 
          created_at: client.created_at || new Date().toISOString(),
          updated_at: client.updated_at || new Date().toISOString(),
        }))
      } else {
        throw new Error('La réponse API ne contient pas de tableau de données valide')
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Erreur lors du chargement des clients'
      console.error('Erreur API:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchClient = async (id: number): Promise<Client | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/clients/${id}`)
      // Vérifiez si response.data contient un objet encapsulé
      const clientData = response.data.data || response.data // Ajustez selon la structure de votre API
      if (clientData && typeof clientData === 'object' && 'id' in clientData) {
        currentClient.value = {
          id: clientData.id,
          name: clientData.name || 'Inconnu',
          email: clientData.email || 'N/A',
          phone: clientData.phone || null,
          address: clientData.address || null,
          user_id: clientData.user_id || null,
          hourly_rate: clientData.hourly_rate || null,
          default_weekly_working_hours: clientData.default_weekly_working_hours || 0,
          weekly_working_hours: clientData.weekly_working_hours || 0,
          city: clientData.city || null,
          status: clientData.status || null,
          postal_code: clientData.postal_code || null,
          country: clientData.country || null,
          currency: clientData.currency || null,
          created_at: clientData.created_at || new Date().toISOString(),
          updated_at: clientData.updated_at || new Date().toISOString(),
        }
        return currentClient.value
      } else {
        throw new Error('Données du client invalides')
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement du client'
      return null
    } finally {
      loading.value = false
    }
  }

  const createClient = async (clientData: Partial<Client>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/clients', clientData)
      clients.value.push(response.data)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création du client'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateClient = async (id: number, clientData: Partial<Client>): Promise<Client | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/clients/${id}`, clientData)
      const updatedClient = response.data.data || response.data
      if (updatedClient && 'id' in updatedClient) {
        const index = clients.value.findIndex(c => c.id === id)
        if (index !== -1) {
          clients.value[index] = updatedClient as Client
        }
        if (currentClient.value?.id === id) {
          currentClient.value = updatedClient as Client
        }
        return updatedClient as Client
      }
      return null
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour du client'
      return null
    } finally {
      loading.value = false
    }
  }

  /* const updateClient = async (id: number, clientData: Partial<Client>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/clients/${id}`, clientData)
      const index = clients.value.findIndex(c => c.id === id)
      if (index !== -1) {
        clients.value[index] = response.data
      }
      if (currentClient.value?.id === id) {
        currentClient.value = response.data
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour du client'
      return null
    } finally {
      loading.value = false
    }
  } */

  const deleteClient = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/clients/${id}`)
      clients.value = clients.value.filter(c => c.id !== id)
      if (currentClient.value?.id === id) {
        currentClient.value = null
      }
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression du client'
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    clients,
    currentClient,
    loading,
    error,
    clientsCount,
    fetchClients,
    fetchClient,
    createClient,
    updateClient,
    deleteClient
  }
})