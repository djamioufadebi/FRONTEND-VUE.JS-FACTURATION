import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from './auth'
import { User, Client } from '../types'

// ... (Les interfaces InvoiceItem, TimesheetEntry, Timesheet, Invoice ne changent pas) ...
export interface InvoiceItem {
  id?: number
  description: string
  quantity: number
  unit_price: number
  date_from?: string
  date_to?: string
  hours?: number | string;
  rate?: number | string;
  total_amount?: number
  total: number
}

export interface TimesheetEntry {
  id?: number
  timesheet_id?: number
  client_id: number
  user_id?: number | null
  date: string
  project_name?: string
  description?: string
  hours: number
  hourly_rate: number
  total: number
  is_billable: boolean
  status: 'draft' | 'pending' | 'submitted' | 'approved' | 'rejected' | 'invoiced'
  start_time?: string
  end_time?: string
}

export interface Timesheet {
  id: number
  user_id: number
  user: User
  client_id: number
  client: Client
  date: string
  hours: string
  start_time?: string
  end_time?: string
  description?: string
  global_comment?: string
  status: 'draft' | 'pending' | 'submitted' | 'approved' | 'rejected' | 'invoiced'
  is_billable: boolean
  invoiced: boolean
  created_at: string
  updated_at: string | null
  total_hours: number
  total_billable_hours: number
  total_amount: number
  entries: TimesheetEntry[]
}

export interface Invoice {
  user_id: number
  user: User
  total_ttc: number
  total_ht: number
  id: number
  invoice_number: string
  invoice_date: string
  period_start?: string
  period_end?: string
  client_id: number
  client?: {
    id: number
    name: string
    email: string
    phone: string
    hourly_rate: number
    address: string
    city: string
  }
  timesheet_id?: number
  timesheets?: Timesheet[]
  issue_date: string
  due_date: string
  status: 'draft' | 'sent' | 'paid' | 'overdue'
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  notes?: string
  attention?: string
lines: InvoiceItem[]
created_at: string
updated_at: string
include_taxes?: boolean
spontaneous?: boolean
}


export const useInvoiceStore = defineStore('invoices', () => {
  const invoices = ref<{ data: Invoice[]; meta: { total: number; last_page: number }; links?: any }>({
    data: [],
    meta: { total: 0, last_page: 1 },
  })
  const currentInvoice = ref<Invoice | null>(null)
  
  // **NOUVEAU** : State pour les feuilles de temps de prévisualisation
  const timesheetsForPreview = ref<Timesheet[]>([])

  const loading = ref(false)
  const error = ref<string | null>(null)
  const showAutomaticModal = ref(false)
  const showSpontaneousModal = ref(false)
  const currentPage = ref(1)
  const perPage = ref(10)
  const reportData = ref<{
    total_invoices: number
    paid_invoices: number
    pending_invoices: number
    overdue_invoices: number
    invoices: Invoice[]
  } | null>(null)
  const saving = ref(false)

  const TPS_RATE = 5.0
  const TVQ_RATE = 9.975
  const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE
    
    // ... (les computed properties ne changent pas)
    const totalTaxes = computed(() => {
    return invoices.value.data.reduce((total, invoice) => {
      const tps = invoice.total * TPS_RATE / 100
      const tvq = invoice.total * TVQ_RATE / 100
      return total + tps + tvq
    }, 0)
  })

  const totalRevenueWithoutTax = computed(() => {
    return invoices.value.data.reduce((total, invoice) => {
      const amount = typeof invoice.total_ht === 'number' ? invoice.total_ht : parseFloat(String(invoice.total_ht).replace(/[^0-9.-]/g, '')) || 0;
      return total + amount;
    }, 0)
  })

  const invoicesCount = computed(() => invoices.value.data.length)

    const totalRevenue = computed(() =>
        invoices.value.data.reduce((sum, invoice) => {
            const amount = typeof invoice.total_ttc === 'number' ? invoice.total_ttc : parseFloat(String(invoice.total_ttc).replace(/[^0-9.-]/g, '')) || 0;
            return sum + amount;
        }, 0)
    );

    // Calcul du montant en attente (factures avec statut 'sent')
    const pendingAmount = computed(() =>
        invoices.value.data
        .filter((inv) => inv.status === 'sent')
        .reduce((sum, inv) => sum + (inv.total_ttc || 0), 0)
    );


    // **NOUVELLE ACTION** : Pour charger les timesheets dans le modal
    const fetchTimesheetsForInvoicePreview = async (filters: { client_id: number; date_from: string; date_to: string }) => {
        try {
            // Utilise l'endpoint existant de timesheets, mais on le stocke localement pour le modal
            const response = await api.get('/timesheets', {
                params: {
                    ...filters,
                    is_billable: true, // On ne veut que les heures facturables
                    per_page: 1000, // On s'assure de tout récupérer pour le mois
                }
            });
            if (response.data && Array.isArray(response.data.data)) {
                timesheetsForPreview.value = response.data.data as Timesheet[];
            } else {
                timesheetsForPreview.value = [];
            }
        } catch (err) {
            console.error("Erreur lors de la récupération des timesheets pour la prévisualisation", err);
            timesheetsForPreview.value = [];
        }
    };


    // ... (les autres actions comme fetchInvoices, fetchInvoice etc., restent les mêmes)

      const fetchInvoices = async (filters: {
    search_query?: string | null
    status_filter?: string | null
    customFilter?: { startDate: string; endDate: string } | null
    filter_by?: string | null
    currency?: string | null
    client?: string | null
    client_id?: number | null
    date_from?: string | null
    date_to?: string | null
    due_date?: string | null
    page?: number
    period_filter?: string | null
  } = {}) => {
    try {
      loading.value = true
      error.value = null

      const validFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== null && value !== ''),
      )
      const response = await api.get('/invoices', { params: validFilters })
      if (response.data && typeof response.data === 'object') {
        if (Array.isArray(response.data.data)) {
          invoices.value = {
            data: response.data.data,
            meta: {
              total: Array.isArray(response.data.meta.total) ? response.data.meta.total[0] : response.data.meta.total || 0,
              last_page: Array.isArray(response.data.meta.last_page)
                ? response.data.meta.last_page[0]
                : response.data.meta.last_page || 1,
            },
            links: response.data.links,
          }
        } else {
          throw new Error('Données invalides dans la réponse: ' + JSON.stringify(response.data))
        }
      } else {
        throw new Error('Structure de réponse inattendue de l’API')
      }

      currentPage.value = validFilters.page ? parseInt(validFilters.page as string, 10) : 1
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des factures'
      console.error('API Error:', err.response?.data)
      invoices.value = { data: [], meta: { total: 0, last_page: 1 } }
    } finally {
      loading.value = false
    }
  }

  const fetchInvoice = async (id: number): Promise<Invoice | null> => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/invoices/${id}`)
      const invoiceData = response.data.data || response.data
      if (invoiceData && typeof invoiceData === 'object' && 'id' in invoiceData) {
        currentInvoice.value = invoiceData as Invoice
        return currentInvoice.value
      } else {
        throw new Error('Données de la facture invalides')
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const createInvoice = async (invoiceData: Partial<Invoice>): Promise<Invoice | null> => {
    try {
      loading.value = true
      error.value = null
      const subtotal = invoiceData.subtotal || invoiceData.lines?.reduce((sum, item) => sum + item.total, 0) || 0
      const { totalTax, total } = calculateTaxes(subtotal)
      const dataWithTaxes = {
        ...invoiceData,
        subtotal,
        tax_rate: TOTAL_TAX_RATE,
        tax_amount: totalTax,
        total,
      }
      const response = await api.post('/invoices', dataWithTaxes)
      const newInvoice = response.data.data || response.data
      if (newInvoice && 'id' in newInvoice) {
        invoices.value.data.push(newInvoice as Invoice)
        invoices.value.meta.total += 1
        return newInvoice as Invoice
      }
      return null
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const updateInvoice = async (id: number, invoiceData: Partial<Invoice>): Promise<Invoice | null> => {
    try {
      loading.value = true
      error.value = null
      let subtotal = invoiceData.subtotal || (currentInvoice.value?.subtotal || 0)
      if (invoiceData.lines) {
        subtotal = invoiceData.lines.reduce((sum, item) => sum + item.total, 0)
      }
      const { totalTax, total } = calculateTaxes(subtotal)
      const dataWithTaxes = {
        ...invoiceData,
        subtotal,
        tax_rate: TOTAL_TAX_RATE,
        tax_amount: totalTax,
        total,
      }
      const response = await api.put(`/invoices/${id}`, dataWithTaxes)
      const updatedInvoice = response.data.data || response.data
      if (updatedInvoice && 'id' in updatedInvoice) {
        const index = invoices.value.data.findIndex((inv) => inv.id === id)
        if (index !== -1) {
          invoices.value.data[index] = updatedInvoice as Invoice
        }
        if (currentInvoice.value?.id === id) {
          currentInvoice.value = updatedInvoice as Invoice
        }
        return updatedInvoice as Invoice
      }
      return null
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la facture'
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteInvoice = async (id: number): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/invoices/${id}`)
      invoices.value.data = invoices.value.data.filter((inv) => inv.id !== id)
      invoices.value.meta.total -= 1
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
        responseType: 'blob',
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
        recipient_type: 'client',
        recipients,
        message,
      })
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi par email'
      return null
    } finally {
      loading.value = false
    }
  }

  const downloadPDF = async (id: number): Promise<Blob | null> => {
    try {
      loading.value = true
      error.value = null
      const authStore = useAuthStore()
      if (!authStore.token) {
        error.value = 'Aucun token d\'authentification disponible.'
        return null
      }
      const response = await api.get(`/invoices/${id}/pdf`, {
        responseType: 'blob',
        headers: { Authorization: `Bearer ${authStore.token}` },
      })
      if (!response.data) throw new Error('Aucune donnée reçue pour le PDF')
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || `Erreur lors du téléchargement du PDF: ${err.message}`
      console.error('Détails de l\'erreur:', err.response || err)
      return null
    } finally {
      loading.value = false
    }
  }

  const sendEmail = async (id: number, recipientType: 'client' | 'accountant', customEmail?: string, message?: string): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null
      const authStore = useAuthStore()
      let recipients: string[] = []

      if (recipientType === 'client' && currentInvoice.value?.client?.email) {
        recipients = [currentInvoice.value.client.email]
      } else if (recipientType === 'accountant') {
        const accountantEmail = authStore.user?.accountant_email || customEmail
        if (!accountantEmail) {
          error.value = 'L\'email du comptable n\'est pas défini. Veuillez le saisir.'
          return false
        }
        recipients = [accountantEmail]
      }

      if (recipients.length === 0) {
        error.value = 'Aucun destinataire valide trouvé.'
        return false
      }

      const response = await api.post(`/invoices/${id}/send-email`, {
        recipient_type: recipientType,
        recipients,
        message,
      })
      if (response.status === 200) return true
      throw new Error('Échec de l’envoi de l’email')
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi par email'
      return false
    } finally {
      loading.value = false
    }
  }

  const exportReport = async (format: string): Promise<Blob | null> => {
    try {
      loading.value = true
      error.value = null
      const url = `/reports/export/${format}`
      const response = await api.get(url, {
        responseType: 'blob',
        headers: { Authorization: `Bearer ${useAuthStore().token}` },
      })
      if (!response.data) throw new Error(`Aucune donnée reçue pour l’export en ${format.toUpperCase()}`)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || `Erreur lors de l’exportation en ${format.toUpperCase()}`
      return null
    } finally {
      loading.value = false
    }
  }

  const generateReport = async (filters: {
    start_date: string;
    end_date: string;
    client_id?: number | undefined;
    category?: string;
  }) => {
    try {
      loading.value = true;
      error.value = null;
      const response = await api.get('/reports/invoices', {
        params: filters,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || 'no-token'}`,
        },
      });
      reportData.value = response.data;
    } catch (err: any) {
      console.error('Erreur détaillée:', err.response || err);
      error.value = err.response?.data?.message || 'Erreur lors de la génération du rapport';
      reportData.value = null;
    } finally {
      loading.value = false;
    }
  }

  const exportReportPDF = async (filters: {
    start_date: string
    end_date: string
    client_id?: number | undefined
    category?: string
  }) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/reports/invoices/export/pdf', {
        params: filters,
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `rapport_factures_${new Date().toISOString().slice(0, 10)}.pdf`)
      document.body.appendChild(link)
      link.click()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'export PDF'
    } finally {
      loading.value = false
    }
  }

  const exportReportExcel = async (filters: {
    start_date: string
    end_date: string
    client_id?: number | undefined
    category?: string
  }) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/reports/invoices/export/excel', {
        params: filters,
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `rapport_factures_${new Date().toISOString().slice(0, 10)}.xlsx`)
      document.body.appendChild(link)
      link.click()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'export Excel'
    } finally {
      loading.value = false
    }
  }

  const sendReportByEmail = async (
    filters: { start_date: string; end_date: string; client_id?: number | undefined; category?: string },
    recipients: string[],
    format: 'pdf' | 'excel',
  ) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/reports/invoices/send-email', {
        filters,
        recipients,
        format,
      })
      return response.data.success
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'envoi par email'
      return false
    } finally {
      loading.value = false
    }
  }

 const markAsSent = async (id: number): Promise<boolean> => {
    try {
        loading.value = true
        error.value = null
        const response = await api.put(`/invoices/${id}/mark-as-sent`)
        if (response.data.success) {
            await fetchInvoices();
            return true;
        }
        throw new Error('Échec de la mise à jour du statut');
    } catch (err: any) {
        error.value = err.message || 'Erreur lors de la mise à jour du statut'
        return false
    } finally {
      loading.value = false
    }
  }

 const markAsPaid = async (id: number): Promise<boolean> => {
    try {
        loading.value = true
        error.value = null
        const response = await api.put(`/invoices/${id}/mark-as-paid`)
        if (response.data.success) {
            await fetchInvoices();
            return true;
        }
        throw new Error('Échec de la mise à jour du statut');
    } catch (err: any) {
        error.value = err.message || 'Erreur lors de la mise à jour du statut';
        return false;
    } finally {
      loading.value = false
    }
  }

  const createAutomaticInvoice = async (invoiceData: Partial<Invoice>): Promise<Invoice | null> => {
    try {
      saving.value = true
      error.value = null

      const authStore = useAuthStore()
      if (!authStore.token) {
        error.value = 'Aucun token d\'authentification disponible.'
        return null
      }

      const subtotal = invoiceData.lines?.reduce((sum, line) => sum + (line.quantity * line.unit_price), 0) || 0
      const { totalTax, total } = calculateTaxes(subtotal)
      const userId = authStore.user?.id || 0

      const dataToSend = {
        user_id: userId,
        client_id: invoiceData.client_id,
        invoice_date: invoiceData.invoice_date,
        issue_date: invoiceData.invoice_date,
        due_date: invoiceData.due_date,
        status: 'draft',
        lines: invoiceData.lines,
        include_taxes: invoiceData.include_taxes ?? true,
        subtotal,
        tax_rate: TOTAL_TAX_RATE,
        tax_amount: totalTax,
        total_ttc: total,
      }

      const response = await api.post('/invoices/automatic', dataToSend, {
        headers: { Authorization: `Bearer ${authStore.token}` },
      })

      const newInvoice = response.data.data || response.data
      if (newInvoice && 'id' in newInvoice) {
        invoices.value.data.push(newInvoice as Invoice)
        invoices.value.meta.total += 1
        showAutomaticModal.value = false
        return newInvoice as Invoice
      }
      return null
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la facture automatique'
      console.error('Détails de l\'erreur:', err.response || err)
      return null
    } finally {
      saving.value = false
    }
  }

  const updateAutomaticInvoice = async (id: number, invoiceData: Partial<Invoice>): Promise<Invoice | null> => {
    try {
      loading.value = true;
      error.value = null;

      const authStore = useAuthStore();
      if (!authStore.token) {
        error.value = 'Aucun token d\'authentification disponible.';
        return null;
      }

      const dataToSend = {
        client_id: invoiceData.client_id,
        invoice_date: invoiceData.invoice_date,
        due_date: invoiceData.due_date,
        period_start: invoiceData.period_start,
        period_end: invoiceData.period_end,
        include_taxes: invoiceData.include_taxes ?? true,
      };

      const response = await api.put(`/invoices/${id}/automatic/update`, dataToSend, {
        headers: { Authorization: `Bearer ${authStore.token}` },
      });

      const updatedInvoice = response.data.data || response.data;
      if (updatedInvoice && 'id' in updatedInvoice) {
        const index = invoices.value.data.findIndex((inv) => inv.id === id);
        if (index !== -1) {
          invoices.value.data[index] = updatedInvoice as Invoice;
        }
        if (currentInvoice.value?.id === id) {
          currentInvoice.value = updatedInvoice as Invoice;
        }
        return updatedInvoice as Invoice;
      }
      return null;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la facture automatique';
      console.error('Détails de l\'erreur:', err.response || err);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const createSpontaneousInvoice = async (invoiceData: Partial<Invoice>): Promise<Invoice | null> => {
    try {
      saving.value = true
      error.value = null

      const authStore = useAuthStore()
      if (!authStore.token) {
        error.value = 'Aucun token d\'authentification disponible.'
        return null
      }

      const subtotal = invoiceData.lines?.reduce((sum, line) => sum + (line.quantity * line.unit_price), 0) || 0
      const { totalTax, total } = calculateTaxes(subtotal)
      const userId = authStore.user?.id || 0

      const dataToSend = {
        user_id: userId,
        client_id: invoiceData.client_id,
        invoice_date: invoiceData.invoice_date,
        issue_date: invoiceData.invoice_date,
        due_date: invoiceData.due_date,
        status: 'draft',
        lines: invoiceData.lines,
        include_taxes: invoiceData.include_taxes ?? true,
        subtotal,
        tax_rate: TOTAL_TAX_RATE,
        tax_amount: totalTax,
        total_ttc: total,
      }

      const response = await api.post('/invoices/spontaneous', dataToSend, {
        headers: { Authorization: `Bearer ${authStore.token}` },
      })

      const newInvoice = response.data.data || response.data
      if (newInvoice && 'id' in newInvoice) {
        invoices.value.data.push(newInvoice as Invoice)
        invoices.value.meta.total += 1
        showSpontaneousModal.value = false // Fermer le modal après succès
        return newInvoice as Invoice
      }
      return null
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la facture rapide/spontanée'
      console.error('Détails de l\'erreur:', err.response || err)
      return null
    } finally {
      saving.value = false
    }
  }

  const calculateTaxes = (subtotal: number) => {
    const tpsAmount = subtotal * (TPS_RATE / 100)
    const tvqAmount = subtotal * (TVQ_RATE / 100)
    const totalTax = tpsAmount + tvqAmount
    const total = subtotal + totalTax
    return { tps: tpsAmount, tvq: tvqAmount, totalTax, total }
  }

  return {
    invoices,
    currentInvoice,
    timesheetsForPreview, 
    showAutomaticModal,
    showSpontaneousModal,
    loading,
    error,
    currentPage,
    perPage,
    invoicesCount,
    totalRevenue,
    pendingAmount,
    TPS_RATE,
    TVQ_RATE,
    TOTAL_TAX_RATE,
    totalTaxes,
    totalRevenueWithoutTax,
    reportData,
    saving,
    createSpontaneousInvoice,
    createAutomaticInvoice,
    updateAutomaticInvoice,
    fetchInvoices,
    fetchInvoice,
    fetchTimesheetsForInvoicePreview,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    generatePDF,
    sendInvoiceByEmail,
    downloadPDF,
    sendEmail,
    exportReport,
    generateReport,
    exportReportPDF,
    exportReportExcel,
    sendReportByEmail,
    markAsSent,
    markAsPaid,
    calculateTaxes,
  }
})