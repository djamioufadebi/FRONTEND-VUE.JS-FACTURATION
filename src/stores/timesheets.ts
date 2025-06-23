/* import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface TimesheetEntry {
  id?: number
  date: string
  client_id: number
  project_name?: string
  description: string
  hours: number
  hourly_rate: number
  total: number
  is_billable: boolean
  invoiced: boolean
  invoice_id?: number
}

export interface Timesheet {
  id: number
  user_id: number
  week_start: string
  week_end: string
  status: 'draft' | 'submitted' | 'approved' | 'invoiced'
  total_hours: number
  total_billable_hours: number
  total_amount: number
  entries: TimesheetEntry[]
  created_at: string
  updated_at: string
}

export interface QuickInvoice {
  client_id: number
  amount: number
  description: string
  due_date: string
}

export const useTimesheetStore = defineStore('timesheets', () => {
  const timesheets = ref<Timesheet[]>([])
  const currentTimesheet = ref<Timesheet | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const totalHoursThisWeek = computed(() => {
    const thisWeek = getCurrentWeekTimesheet()
    return thisWeek?.total_hours || 0
  })

  const totalBillableHoursThisWeek = computed(() => {
    const thisWeek = getCurrentWeekTimesheet()
    return thisWeek?.total_billable_hours || 0
  })

  const totalAmountThisWeek = computed(() => {
    const thisWeek = getCurrentWeekTimesheet()
    return thisWeek?.total_amount || 0
  })

  const getCurrentWeekTimesheet = () => {
    const today = new Date()
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
    const weekStart = startOfWeek.toISOString().split('T')[0]
    return timesheets.value.find(t => t.week_start === weekStart) || null
  }

  const fetchTimesheets = async (filters?: { start_date?: string; end_date?: string; status?: string }) => {
    try {
      loading.value = true
      error.value = null
      const params = new URLSearchParams()
      if (filters?.start_date) params.append('start_date', filters.start_date)
      if (filters?.end_date) params.append('end_date', filters.end_date)
      if (filters?.status) params.append('status', filters.status)
      
      const response = await api.get(`/timesheets?${params.toString()}`) 
      timesheets.value = Array.isArray(response.data.data) ? response.data.data : []
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des feuilles de temps'
      console.error('API Error:', err.response ? err.response.data : err.message) 
      timesheets.value = []
    } finally {
      loading.value = false
    }
  }

  const fetchTimesheet = async (id: number) => {
    try {
      loading.value = true;
      error.value = null;
      const response = await api.get(`/timesheets/${id}`);
      console.log('Réponse brute de l’API:', response.data);

      // Vérification et transformation de la réponse
      if (!response.data) {
        throw new Error('Aucune donnée reçue de l’API');
      }

      // La réponse semble être une entrée unique ou une timesheet aplatie
      const rawData = response.data;
      const transformedTimesheet: Timesheet = {
        id: rawData.id,
        user_id: rawData.user_id,
        week_start: rawData.date, // Utilisation de 'date' comme semaine de départ (à ajuster selon l’API)
        week_end: '', // À calculer ou récupérer depuis l’API si disponible
        status: rawData.status as 'draft' | 'submitted' | 'approved' | 'invoiced',
        total_hours: parseFloat(rawData.total_hours || rawData.hours || '0'),
        total_billable_hours: parseFloat(rawData.total_billable_hours || (rawData.is_billable ? rawData.hours : '0')),
        total_amount: parseFloat(rawData.total_amount || '0'),
        entries: [],
        created_at: rawData.created_at,
        updated_at: rawData.updated_at,
      };

      currentTimesheet.value = transformedTimesheet;
      console.log('Timesheet transformé:', currentTimesheet.value);
      return currentTimesheet.value;
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Erreur lors du chargement de la feuille de temps';
      console.error('Erreur détaillée:', err.response ? err.response.data : err.message);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const createTimesheet = async (weekStart: string) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/timesheets', { week_start: weekStart })
      timesheets.value.push(response.data.data)
      return response.data.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la feuille de temps'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateTimesheet = async (id: number, timesheetData: Partial<Timesheet>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/timesheets/${id}`, timesheetData)
      const index = timesheets.value.findIndex(t => t.id === id)
      if (index !== -1) {
        timesheets.value[index] = response.data.data
      }
      if (currentTimesheet.value?.id === id) {
        currentTimesheet.value = response.data.data
      }
      return response.data.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la feuille de temps'
      return null
    } finally {
      loading.value = false
    }
  }

  const addEntry = async (timesheetId: number, entry: Omit<TimesheetEntry, 'id'>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/timesheets/${timesheetId}/entries`, entry)
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        timesheet.entries.push(response.data)
        recalculateTimesheet(timesheet)
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'ajout de l\'entrée'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateEntry = async (timesheetId: number, entryId: number, entry: Partial<TimesheetEntry>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/timesheets/${timesheetId}/entries/${entryId}`, entry)
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        const entryIndex = timesheet.entries.findIndex(e => e.id === entryId)
        if (entryIndex !== -1) {
          timesheet.entries[entryIndex] = response.data
          recalculateTimesheet(timesheet)
        }
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'entrée'
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteEntry = async (timesheetId: number, entryId: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/timesheets/${timesheetId}/entries/${entryId}`)
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        timesheet.entries = timesheet.entries.filter(e => e.id !== entryId)
        recalculateTimesheet(timesheet)
      }
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'entrée'
      return false
    } finally {
      loading.value = false
    }
  }

  const copyPreviousWeek = async (currentTimesheetId: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/timesheets/${currentTimesheetId}/copy-previous`)
      const index = timesheets.value.findIndex(t => t.id === currentTimesheetId)
      if (index !== -1) {
        timesheets.value[index] = response.data.data
      }
      return response.data.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la copie de la semaine précédente'
      return null
    } finally {
      loading.value = false
    }
  }

  const generateInvoiceFromTimesheet = async (timesheetId: number, clientId?: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/timesheets/${timesheetId}/generate-invoice`, {
        client_id: clientId
      })
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        timesheet.entries.forEach(entry => {
          if (!clientId || entry.client_id === clientId) {
            entry.invoiced = true
            entry.invoice_id = response.data.id
          }
        })
        timesheet.status = 'invoiced'
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const createQuickInvoice = async (quickInvoice: QuickInvoice) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/invoices/quick', quickInvoice)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la facture rapide'
      return null
    } finally {
      loading.value = false
    }
  }

  const getWeekDates = (weekStart: string) => {
    const start = new Date(weekStart)
    const dates = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      dates.push(date.toISOString().split('T')[0])
    }
    return dates
  }

  const recalculateTimesheet = (timesheet: Timesheet) => {
    timesheet.total_hours = timesheet.entries.reduce((sum, entry) => sum + entry.hours, 0)
    timesheet.total_billable_hours = timesheet.entries
      .filter(entry => entry.is_billable)
      .reduce((sum, entry) => sum + entry.hours, 0)
    timesheet.total_amount = timesheet.entries
      .filter(entry => entry.is_billable)
      .reduce((sum, entry) => sum + entry.total, 0)
  }

  const formatWeekRange = (weekStart: string) => {
    const start = new Date(weekStart)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return `${start.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' })}`
  }

  return {
    timesheets,
    currentTimesheet,
    loading,
    error,
    totalHoursThisWeek,
    totalBillableHoursThisWeek,
    totalAmountThisWeek,
    fetchTimesheets,
    fetchTimesheet,
    createTimesheet,
    updateTimesheet,
    addEntry,
    updateEntry,
    deleteEntry,
    copyPreviousWeek,
    generateInvoiceFromTimesheet,
    createQuickInvoice,
    getWeekDates,
    formatWeekRange,
    getCurrentWeekTimesheet
  }
}) */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface TimesheetEntry {
  id?: number
  timesheet_id?: number
  date: string
  client_id: number
  project_name?: string
  description: string
  hours: number
  hourly_rate: number
  total: number
  is_billable: boolean
  invoiced: boolean
  invoice_id?: number
}

export interface Timesheet {
  id: number
  user_id: number
  client_id: number
  date: string // Remplace week_start pour alignement avec l'API
  status: 'draft' | 'submitted' | 'approved' | 'invoiced'
  total_hours: number
  total_billable_hours: number
  total_amount: number
  entries: TimesheetEntry[]
  created_at: string
  updated_at: string
}

export interface QuickInvoice {
  client_id: number
  amount: number
  description: string
  due_date: string
}

export const useTimesheetStore = defineStore('timesheets', () => {
  const timesheets = ref<Timesheet[]>([])
  const currentTimesheet = ref<Timesheet | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Calculs réactifs
  const totalHoursThisWeek = computed(() => {
    const thisWeek = getCurrentWeekTimesheet()
    return thisWeek?.total_hours || 0
  })

  const totalBillableHoursThisWeek = computed(() => {
    const thisWeek = getCurrentWeekTimesheet()
    return thisWeek?.total_billable_hours || 0
  })

  const totalAmountThisWeek = computed(() => {
    const thisWeek = getCurrentWeekTimesheet()
    return thisWeek?.total_amount || 0
  })

  // Récupère la timesheet de la semaine en cours
  const getCurrentWeekTimesheet = () => {
    const today = new Date()
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
    const weekStart = startOfWeek.toISOString().split('T')[0]
    return timesheets.value.find(t => t.date === weekStart) || null
  }

  // Récupère toutes les timesheets avec filtres
  const fetchTimesheets = async (filters?: { start_date?: string; end_date?: string; status?: string }) => {
    try {
      loading.value = true
      error.value = null
      const params = new URLSearchParams()
      if (filters?.start_date) params.append('start_date', filters.start_date)
      if (filters?.end_date) params.append('end_date', filters.end_date)
      if (filters?.status) params.append('status', filters.status)

      const response = await api.get(`/timesheets?${params.toString()}`)
      timesheets.value = Array.isArray(response.data.data) ? response.data.data : []
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des feuilles de temps'
      console.error('API Error:', err.response ? err.response.data : err.message)
      timesheets.value = []
    } finally {
      loading.value = false
    }
  }

  // Récupère une timesheet spécifique
  const fetchTimesheet = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/timesheets/${id}`)
      console.log('Réponse brute de l’API:', response.data)

      if (!response.data) {
        throw new Error('Aucune donnée reçue de l’API')
      }

      const rawData = response.data
      const transformedTimesheet: Timesheet = {
        id: rawData.id,
        user_id: rawData.user_id,
        client_id: rawData.client_id,
        date: rawData.date,
        status: rawData.status as 'draft' | 'submitted' | 'approved' | 'invoiced',
        total_hours: parseFloat(rawData.total_hours || '0'),
        total_billable_hours: parseFloat(rawData.total_billable_hours || (rawData.is_billable ? rawData.hours : '0')),
        total_amount: parseFloat(rawData.total_amount || '0'),
        entries: Array.isArray(rawData.entries) ? rawData.entries.map((e: any) => ({
          id: e.id,
          timesheet_id: e.timesheet_id,
          date: e.date,
          client_id: e.client_id,
          project_name: e.project_name,
          description: e.description,
          hours: parseFloat(e.hours),
          hourly_rate: parseFloat(e.hourly_rate || '0'),
          total: parseFloat(e.total || '0'),
          is_billable: e.is_billable,
          invoiced: e.invoiced || false,
          invoice_id: e.invoice_id
        })) : [],
        created_at: rawData.created_at,
        updated_at: rawData.updated_at
      }

      currentTimesheet.value = transformedTimesheet
      console.log('Timesheet transformé:', currentTimesheet.value)
      return currentTimesheet.value
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'Erreur lors du chargement de la feuille de temps'
      console.error('Erreur détaillée:', err.response ? err.response.data : err.message)
      return null
    } finally {
      loading.value = false
    }
  }

  // Crée une nouvelle timesheet avec entrées
  const createTimesheet = async (timesheetData: { client_id: number; date: string; entries: Omit<TimesheetEntry, 'id' | 'timesheet_id'>[] }) => {
    try {
      loading.value = true
      error.value = null
      const payload = {
        client_id: timesheetData.client_id,
        date: timesheetData.date,
        entries: timesheetData.entries.map(entry => ({
          ...entry,
          hourly_rate: entry.hourly_rate || 50.0, // Valeur par défaut
          total: entry.hours * (entry.hourly_rate || 50.0)
        }))
      }
      const response = await api.post('/timesheets', payload)
      const newTimesheet = response.data.data
      timesheets.value.push(newTimesheet)
      return newTimesheet
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la feuille de temps'
      return null
    } finally {
      loading.value = false
    }
  }

  // Met à jour une timesheet
  const updateTimesheet = async (id: number, timesheetData: Partial<Timesheet>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/timesheets/${id}`, timesheetData)
      const index = timesheets.value.findIndex(t => t.id === id)
      if (index !== -1) {
        timesheets.value[index] = response.data.data
      }
      if (currentTimesheet.value?.id === id) {
        currentTimesheet.value = response.data.data
      }
      return response.data.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la feuille de temps'
      return null
    } finally {
      loading.value = false
    }
  }

  // Ajoute une entrée
  const addEntry = async (timesheetId: number, entry: Omit<TimesheetEntry, 'id'>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/timesheets/${timesheetId}/entries`, entry)
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        timesheet.entries.push(response.data)
        recalculateTimesheet(timesheet)
      }
      if (currentTimesheet.value?.id === timesheetId) {
        currentTimesheet.value?.entries.push(response.data)
        recalculateTimesheet(currentTimesheet.value)
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'ajout de l\'entrée'
      return null
    } finally {
      loading.value = false
    }
  }

  // Met à jour une entrée
  const updateEntry = async (timesheetId: number, entryId: number, entry: Partial<TimesheetEntry>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.put(`/timesheets/${timesheetId}/entries/${entryId}`, entry)
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        const entryIndex = timesheet.entries.findIndex(e => e.id === entryId)
        if (entryIndex !== -1) {
          timesheet.entries[entryIndex] = response.data
          recalculateTimesheet(timesheet)
        }
      }
      if (currentTimesheet.value?.id === timesheetId) {
        const currentEntryIndex = currentTimesheet.value?.entries.findIndex(e => e.id === entryId)
        if (currentEntryIndex !== -1) {
          currentTimesheet.value!.entries[currentEntryIndex] = response.data
          recalculateTimesheet(currentTimesheet.value!)
        }
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'entrée'
      return null
    } finally {
      loading.value = false
    }
  }

  // Supprime une entrée
  const deleteEntry = async (timesheetId: number, entryId: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/timesheets/${timesheetId}/entries/${entryId}`)
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        timesheet.entries = timesheet.entries.filter(e => e.id !== entryId)
        recalculateTimesheet(timesheet)
      }
      if (currentTimesheet.value?.id === timesheetId) {
        currentTimesheet.value!.entries = currentTimesheet.value!.entries.filter(e => e.id !== entryId)
        recalculateTimesheet(currentTimesheet.value!)
      }
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'entrée'
      return false
    } finally {
      loading.value = false
    }
  }

  // Copie la semaine précédente
  const copyPreviousWeek = async (currentTimesheetId: number, fromDate: string, toDate: string) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/timesheets/copy', { from_date: fromDate, to_date: toDate })
      const newTimesheet = response.data.data[0] // Supposant une liste de timesheets
      timesheets.value.push(newTimesheet)
      if (currentTimesheet.value?.id === currentTimesheetId) {
        currentTimesheet.value = newTimesheet
      }
      return newTimesheet
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la copie de la semaine précédente'
      return null
    } finally {
      loading.value = false
    }
  }

  // Génère une facture à partir d'une timesheet
  const generateInvoiceFromTimesheet = async (timesheetId: number, clientId?: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post(`/timesheets/${timesheetId}/generate-invoice`, {
        client_id: clientId
      })
      const timesheet = timesheets.value.find(t => t.id === timesheetId)
      if (timesheet) {
        timesheet.entries.forEach(entry => {
          if (!clientId || entry.client_id === clientId) {
            entry.invoiced = true
            entry.invoice_id = response.data.id
          }
        })
        timesheet.status = 'invoiced'
      }
      if (currentTimesheet.value?.id === timesheetId) {
        currentTimesheet.value!.entries.forEach(entry => {
          if (!clientId || entry.client_id === clientId) {
            entry.invoiced = true
            entry.invoice_id = response.data.id
          }
        })
        currentTimesheet.value!.status = 'invoiced'
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  // Crée une facture rapide
  const createQuickInvoice = async (quickInvoice: QuickInvoice) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/invoices/quick', quickInvoice)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la facture rapide'
      return null
    } finally {
      loading.value = false
    }
  }

  // Récupère les dates d'une semaine
  const getWeekDates = (weekStart: string) => {
    const start = new Date(weekStart)
    const dates = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      dates.push(date.toISOString().split('T')[0])
    }
    return dates
  }

  // Recalcule les totaux d'une timesheet
  const recalculateTimesheet = (timesheet: Timesheet) => {
    timesheet.total_hours = timesheet.entries.reduce((sum, entry) => sum + entry.hours, 0)
    timesheet.total_billable_hours = timesheet.entries
      .filter(entry => entry.is_billable)
      .reduce((sum, entry) => sum + entry.hours, 0)
    timesheet.total_amount = timesheet.entries
      .filter(entry => entry.is_billable)
      .reduce((sum, entry) => sum + entry.total, 0)
  }

  // Formate une plage de dates
  const formatWeekRange = (weekStart: string) => {
    const start = new Date(weekStart)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return `${start.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' })}`
  }

  return {
    timesheets,
    currentTimesheet,
    loading,
    error,
    totalHoursThisWeek,
    totalBillableHoursThisWeek,
    totalAmountThisWeek,
    fetchTimesheets,
    fetchTimesheet,
    createTimesheet,
    updateTimesheet,
    addEntry,
    updateEntry,
    deleteEntry,
    copyPreviousWeek,
    generateInvoiceFromTimesheet,
    createQuickInvoice,
    getWeekDates,
    formatWeekRange,
    getCurrentWeekTimesheet
  }
})
