import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface InvoiceItem {
  id?: number
  description: string
  quantity: number
  unit_price: number
  total: number
}

export interface Invoice {
  id: number
  invoice_number: string
  client_id: number
  client?: {
    id: number
    name: string
    email: string
  }
  issue_date: string
  due_date: string
  status: 'draft' | 'sent' | 'paid' | 'overdue'
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  notes?: string
  items: InvoiceItem[]
  created_at: string
  updated_at: string
}

export const useInvoiceStore = defineStore('invoices', () => {
  const invoices = ref<Invoice[]>([])
  const currentInvoice = ref<Invoice | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Tax rates for Quebec (TPS + TVQ)
  const TPS_RATE = 5.0 // Federal GST
  const TVQ_RATE = 9.975 // Quebec PST
  const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE

  const invoicesCount = computed(() => invoices.value.length)
  const totalRevenue = computed(() => 
    invoices.value.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0)
  )
  const pendingAmount = computed(() => 
    invoices.value.filter(inv => inv.status === 'sent').reduce((sum, inv) => sum + inv.total, 0)
  )

  const fetchInvoices = async () => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/invoices')
      invoices.value = response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des factures'
    } finally {
      loading.value = false
    }
  }

  const fetchInvoice = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/invoices/${id}`)
      currentInvoice.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const createInvoice = async (invoiceData: Partial<Invoice>) => {
    try {
      loading.value = true
      error.value = null
      
      // Calculate taxes automatically
      const subtotal = invoiceData.subtotal || 0
      const taxAmount = subtotal * (TOTAL_TAX_RATE / 100)
      const total = subtotal + taxAmount
      
      const dataWithTaxes = {
        ...invoiceData,
        tax_rate: TOTAL_TAX_RATE,
        tax_amount: taxAmount,
        total: total
      }
      
      const response = await api.post('/invoices', dataWithTaxes)
      invoices.value.push(response.data)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateInvoice = async (id: number, invoiceData: Partial<Invoice>) => {
    try {
      loading.value = true
      error.value = null
      
      // Recalculate taxes if subtotal changed
      if (invoiceData.subtotal !== undefined) {
        const subtotal = invoiceData.subtotal
        const taxAmount = subtotal * (TOTAL_TAX_RATE / 100)
        const total = subtotal + taxAmount
        
        invoiceData.tax_rate = TOTAL_TAX_RATE
        invoiceData.tax_amount = taxAmount
        invoiceData.total = total
      }
      
      const response = await api.put(`/invoices/${id}`, invoiceData)
      const index = invoices.value.findIndex(inv => inv.id === id)
      if (index !== -1) {
        invoices.value[index] = response.data
      }
      if (currentInvoice.value?.id === id) {
        currentInvoice.value = response.data
      }
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteInvoice = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/invoices/${id}`)
      invoices.value = invoices.value.filter(inv => inv.id !== id)
      if (currentInvoice.value?.id === id) {
        currentInvoice.value = null
      }
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de la facture'
      return false
    } finally {
      loading.value = false
    }
  }

  const generatePDF = async (id: number) => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, {
        responseType: 'blob'
      })
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération du PDF'
      return null
    }
  }

  const sendInvoiceByEmail = async (id: number, recipients: string[], message?: string) => {
    try {
      loading.value = true
      error.value = null
      
      const response = await api.post(`/invoices/${id}/send-email`, {
        recipients,
        message
      })
      
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi par email'
      return null
    } finally {
      loading.value = false
    }
  }

  const calculateTaxes = (subtotal: number) => {
    const tpsAmount = subtotal * (TPS_RATE / 100)
    const tvqAmount = subtotal * (TVQ_RATE / 100)
    const totalTaxAmount = tpsAmount + tvqAmount
    const total = subtotal + totalTaxAmount
    
    return {
      tps: tpsAmount,
      tvq: tvqAmount,
      totalTax: totalTaxAmount,
      total: total
    }
  }

  return {
    invoices,
    currentInvoice,
    loading,
    error,
    invoicesCount,
    totalRevenue,
    pendingAmount,
    TPS_RATE,
    TVQ_RATE,
    TOTAL_TAX_RATE,
    fetchInvoices,
    fetchInvoice,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    generatePDF,
    sendInvoiceByEmail,
    calculateTaxes
  }
})