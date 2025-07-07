import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../services/api';
import { useToastStore } from './toast';

// Interface pour un client
export interface Client {
  id: number;
  name: string;
  email: string;
  phone?: string | undefined;
  address?: string | undefined;
  user_id?: number | undefined;
  hourly_rate?: number | undefined;
  weekly_working_hours?: number;
  contract_start_date?: string | undefined;
  city?: string | undefined;
  postal_code?: string | undefined;
  currency?: string | undefined;
  country?: string | undefined;
  status?: string | undefined;
  type?: string | undefined;
  created_at: string;
  updated_at: string;
}

// Interface pour les filtres
export interface Filters {
  searchQuery: string;
  statusFilter: string;
  dateFilter: string;
  contractDateFilter?: string;
  contractEndDateFilter?: string;
  hourlyRateFilter: number | null;
  currencyFilter?: string;
  cityFilter?: string;
  postalCodeFilter?: string;
  countryFilter?: string;
  typeFilter?: string;
}

// Interface pour la pagination
export interface PaginationMeta {
  current_page: number;
  last_page: number;
  total: number;
  perPage: number;
}

// Interface pour les réponses API
interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  message?: string;
  type?: 'success' | 'error' | 'info' | 'warning';
}

// Interface pour les erreurs API
interface ApiError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
  message?: string;
}

export const useClientStore = defineStore('clients', () => {
  const clients = ref<Client[]>([]);
  const currentClient = ref<Client | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const pagination = ref<PaginationMeta>({ current_page: 1, last_page: 1, total: 0, perPage: 10 });

  const clientsCount = computed(() => clients.value.length);

  /**
   * Récupère la liste des clients avec filtres et pagination.
   * @param filters - Filtres pour la requête API
   * @param page - Page courante
   * @param perPage - Nombre d'éléments par page
   */
  const fetchClients = async (
    filters: Filters = {
      searchQuery: '',
      statusFilter: '',
      dateFilter: '',
      contractDateFilter: '',
      hourlyRateFilter: null,
      currencyFilter: '',
      cityFilter: '',
      postalCodeFilter: '',
      countryFilter: '',
    },
    page: number = 1,
    perPage: number = 10
  ) => {
    const toastStore = useToastStore();
    try {
      loading.value = true;
      error.value = null;

      const params = new URLSearchParams();
      if (filters.searchQuery) params.append('search', filters.searchQuery);
      if (filters.statusFilter) params.append('status', filters.statusFilter);
      if (filters.dateFilter) params.append('created_at', filters.dateFilter);
      if (filters.contractDateFilter) params.append('contract_start_date', filters.contractDateFilter);
      if (filters.contractEndDateFilter) params.append('contract_end_date', filters.contractEndDateFilter);
      if (filters.hourlyRateFilter !== null) params.append('hourly_rate', filters.hourlyRateFilter.toString());
      if (filters.currencyFilter) params.append('currency', filters.currencyFilter);
      if (filters.cityFilter) params.append('city', filters.cityFilter);
      if (filters.postalCodeFilter) params.append('postal_code', filters.postalCodeFilter);
      if (filters.countryFilter) params.append('country', filters.countryFilter);
      if (filters.typeFilter) params.append('type', filters.typeFilter);
      params.append('page', page.toString());
      params.append('per_page', perPage.toString());

      const response = await api.get<ApiResponse<Client[]>>('/clients', { params });
      if (response.data.success && Array.isArray(response.data.data)) {
        clients.value = response.data.data.map((client) => ({
          id: client.id,
          name: client.name || 'Inconnu',
          email: client.email || 'N/A',
          phone: client.phone,
          address: client.address,
          user_id: client.user_id,
          hourly_rate: client.hourly_rate,

          weekly_working_hours: client.weekly_working_hours ?? 0,
          contract_start_date: client.contract_start_date,

          city: client.city,
          postal_code: client.postal_code,
          currency: client.currency,
          country: client.country,
          status: client.status,
          created_at: client.created_at || new Date().toISOString(),
          updated_at: client.updated_at || new Date().toISOString(),
        }));
        pagination.value = response.data.meta ?? { current_page: 1, last_page: 1, total: clients.value.length, perPage };
        //toastStore.handleApiResponse(response);
      } else {
        throw new Error('La réponse API ne contient pas de tableau de données valide');
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Erreur lors du chargement des clients';
      toastStore.handleApiError(err as ApiError);
    } finally {
      loading.value = false;
    }
  };

  /**
   * Récupère un client par ID.
   * @param id - ID du client
   * @returns Client ou null
   */
  const fetchClient = async (id: number): Promise<Client | null> => {
    const toastStore = useToastStore();
    try {
      loading.value = true;
      error.value = null;

      const response = await api.get<ApiResponse<Client>>(`/clients/${id}`);
      const clientData = response.data.data;
      if (clientData && typeof clientData === 'object' && 'id' in clientData) {
        currentClient.value = {
          id: clientData.id,
          name: clientData.name || 'Inconnu',
          email: clientData.email || 'N/A',
          phone: clientData.phone,
          address: clientData.address,
          user_id: clientData.user_id,
          hourly_rate: clientData.hourly_rate,

          weekly_working_hours: clientData.weekly_working_hours ?? 0,
          contract_start_date: clientData.contract_start_date,

          city: clientData.city,
          postal_code: clientData.postal_code,
          currency: clientData.currency,
          country: clientData.country,
          status: clientData.status,

          created_at: clientData.created_at || new Date().toISOString(),
          updated_at: clientData.updated_at || new Date().toISOString(),
        };
        toastStore.handleApiResponse(response);
        return currentClient.value;
      }
      throw new Error('Données du client invalides');
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement du client';
      toastStore.handleApiError(err as ApiError);
      return null;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Crée un nouveau client.
   * @param clientData - Données du client
   * @returns Client créé ou null
   */
  const createClient = async (clientData: Partial<Client>): Promise<Client | null> => {
    const toastStore = useToastStore();
    try {
      loading.value = true;
      error.value = null;

      if (!clientData.name?.trim() || !clientData.email?.trim()) {
        throw new Error('Le nom et l\'email sont requis');
      }

      const response = await api.post<ApiResponse<Client>>('/clients', clientData);
      const newClient = response.data.data;
      clients.value.push(newClient);
      toastStore.handleApiResponse(response);
      return newClient;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création du client';
      toastStore.handleApiError(err as ApiError);
      return null;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Met à jour un client.
   * @param id - ID du client
   * @param clientData - Données à mettre à jour
   * @returns Client mis à jour ou null
   */
  const updateClient = async (id: number, clientData: Partial<Client>): Promise<Client | null> => {
    const toastStore = useToastStore();
    try {
      loading.value = true;
      error.value = null;

      const response = await api.put<ApiResponse<Client>>(`/clients/${id}`, clientData);
      const updatedClient = response.data.data;
      if (updatedClient && 'id' in updatedClient) {
        const index = clients.value.findIndex(c => c.id === id);
        if (index !== -1) {
          clients.value[index] = updatedClient;
        }
        if (currentClient.value?.id === id) {
          currentClient.value = updatedClient;
        }
        toastStore.handleApiResponse(response);
        return updatedClient;
      }
      return null;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour du client';
      toastStore.handleApiError(err as ApiError);
      return null;
    } finally {
      loading.value = false;
    }
  };

  /**
   * Supprime un client.
   * @param id - ID du client
   * @returns Vrai si supprimé, faux sinon
   */
  const deleteClient = async (id: number): Promise<boolean> => {
    const toastStore = useToastStore();
    try {
      loading.value = true;
      error.value = null;

      const response = await api.delete<ApiResponse<null>>(`/clients/${id}`);
      clients.value = clients.value.filter(c => c.id !== id);
      if (currentClient.value?.id === id) {
        currentClient.value = null;
      }
      toastStore.handleApiResponse(response);
      return true;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression du client';
      toastStore.handleApiError(err as ApiError);
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    clients,
    currentClient,
    loading,
    error,
    pagination,
    clientsCount,
    fetchClients,
    fetchClient,
    createClient,
    updateClient,
    deleteClient,
  };
});