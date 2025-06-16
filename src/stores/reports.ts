import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '../services/api'

export interface ReportFilters {
  start_date?: string
  end_date?: string
  client_id?: number
  category?: string
  status?: string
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

  const generateReport = async (filters: ReportFilters) => {
    try {
      loading.value = true
      error.value = null
      
      const response = await api.post('/reports/generate', filters)
      reportData.value = response.data
      
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération du rapport'
      return null
    } finally {
      loading.value = false
    }
  }

  const exportReportPDF = async (filters: ReportFilters) => {
    try {
      const response = await api.post('/reports/export/pdf', filters, {
        responseType: 'blob'
      })
      
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rapport-${new Date().toISOString().split('T')[0]}.pdf`
      link.click()
      window.URL.revokeObjectURL(url)
      
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'export PDF'
      return false
    }
  }

  const exportReportExcel = async (filters: ReportFilters) => {
    try {
      const response = await api.post('/reports/export/excel', filters, {
        responseType: 'blob'
      })
      
      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `rapport-${new Date().toISOString().split('T')[0]}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'export Excel'
      return false
    }
  }

  const sendReportByEmail = async (filters: ReportFilters, recipients: string[], type: 'pdf' | 'excel' = 'pdf') => {
    try {
      loading.value = true
      error.value = null
      
      const response = await api.post('/reports/send-email', {
        filters,
        recipients,
        format: type
      })
      
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi par email'
      return null
    } finally {
      loading.value = false
    }
  }

  return {
    reportData,
    loading,
    error,
    generateReport,
    exportReportPDF,
    exportReportExcel,
    sendReportByEmail
  }
})