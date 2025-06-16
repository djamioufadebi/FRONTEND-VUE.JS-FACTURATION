import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface Client {
  id: number
  name: string
  email: string
  phone?: string
  address?: string
  city?: string
  postal_code?: string
  country?: string
  created_at: string
  updated_at: string
}

export const useClientStore = defineStore('clients', () => {
  const clients = ref<Client[]>([])
  const currentClient = ref<Client | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const clientsCount = computed(() => clients.value.length)

  const fetchClients = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/clients')
      clients.value = response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des clients'
    } finally {
      loading.value = false
    }
  }

  const fetchClient = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/clients/${id}`)
      currentClient.value = response.data
      return response.data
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

  const updateClient = async (id: number, clientData: Partial<Client>) => {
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
  }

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