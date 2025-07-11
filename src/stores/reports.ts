import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '../services/api'
import { useToastStore } from '../stores/toast'

export interface ReportFilters {
  start_date?: string
  end_date?: string
  client_id?: number
  category?: string
  status?: string
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  total: number;
  perPage: number;
}
export interface ReportData {
  invoices: {
    total: number
    count: number
    by_status: Record<string, { count: number; total: number }>
    by_client: Array<{ client_name: string; count: number; total: number }>
  }
  expenses: {
    total: number
    count: number
    by_category: Record<string, { count: number; total: number }>
  }
  summary: {
    revenue: number
    expenses: number
    profit: number
    profit_margin: number
  }
}

export const useReportStore = defineStore('reports', () => {
  const reportData = ref<ReportData | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const toastStore = useToastStore()

  const validateFilters = (filters: ReportFilters): boolean => {
    if (!filters.start_date || !filters.end_date) {
      error.value = 'Veuillez sélectionner une date de début et de fin.'
      return false
    }
    if (new Date(filters.start_date) > new Date(filters.end_date)) {
      error.value = 'La date de début doit être antérieure ou égale à la date de fin.'
      return false
    }
    error.value = null
    return true
  }

  const generateReport = async (filters: ReportFilters) => {
    if (!validateFilters(filters)) return null

    try {
      loading.value = true
      error.value = null
      const response = await api.get('/reports', { params: filters })
      console.log('API Response:', response.data)
      reportData.value = response.data.data
      toastStore.handleApiResponse(response)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération du rapport'
      reportData.value = null
      toastStore.handleApiError(err)
      return null
    } finally {
      loading.value = false
    }
  }

  const exportReportPDF = async (filters: ReportFilters) => {
    if (!validateFilters(filters)) return false

    try {
      const response = await api.get('/reports/export/pdf', { params: filters, responseType: 'blob' })
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rapport-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      toastStore.handleApiResponse({ data: { message: 'Export PDF réussi' } })
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'export PDF'
      toastStore.handleApiError(err)
      return false
    }
  }

  const exportReportExcel = async (filters: ReportFilters) => {
    if (!validateFilters(filters)) return false

    try {
      const response = await api.get('/reports/export/excel', { params: filters, responseType: 'blob' })
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rapport-${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      toastStore.handleApiResponse({ data: { message: 'Export Excel réussi' } })
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'export Excel'
      toastStore.handleApiError(err)
      return false
    }
  }

  // Envoi par email
  const sendReportByEmail = async (filters: ReportFilters, recipients: string[], type: 'pdf' | 'excel' = 'pdf') => {
    if (!validateFilters(filters) || recipients.length === 0) {
      error.value = 'Veuillez vérifier les filtres et ajouter au moins un destinataire.'
      return null
    }

    try {
      loading.value = true
      error.value = null
      const response = await api.post('/reports/send-email', {
        filters,
        recipients,
        format: type
      })
      toastStore.handleApiResponse(response)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi par email'
      toastStore.handleApiError(err)
      return null
    } finally {
      loading.value = false
    }
  }

  // Nettoyage des données
  const clearReportData = () => {
    reportData.value = null
    error.value = null
  }

  return {
    reportData,
    loading,
    error,
    generateReport,
    exportReportPDF,
    exportReportExcel,
    sendReportByEmail,
    clearReportData
  }
})