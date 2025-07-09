
  import { defineStore } from 'pinia'
  import { ref, computed } from 'vue'
  import { api } from '../services/api'
  import { useAuthStore } from './auth'
  import { useToastStore } from '../stores/toast';

  export interface InvoiceItem {
    id?: number
    description: string
    quantity: number
    unit_price: number
    total: number
  }

  export interface Invoice {
    user_id: number
    total_ttc: number
    id: number
    invoice_number: string
    invoice_date: string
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
    lines: InvoiceItem[]
    created_at: string
    updated_at: string
  }

  export const useInvoiceStore = defineStore('invoices', () => {
    const toastStore = useToastStore();
    const invoices = ref<{ data: Invoice[]; meta: { total: number; last_page: number }; links?: any }>({ data: [], meta: { total: 0, last_page: 1 } })
    const currentInvoice = ref<Invoice | null>(null)
    const loading = ref(false)
    const error = ref<string | null>(null)
    const currentPage = ref(1)
    const perPage = ref(10)


    const TPS_RATE = 5.0 // Federal GST
    const TVQ_RATE = 9.975 // Quebec PST
    const TOTAL_TAX_RATE = TPS_RATE + TVQ_RATE

    const invoicesCount = computed(() => invoices.value.meta.total || invoices.value.data.length)
    const totalRevenue = computed(() =>
      invoices.value.data.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0)
    )
    const pendingAmount = computed(() =>
      invoices.value.data.filter(inv => inv.status === 'sent').reduce((sum, inv) => sum + inv.total, 0)
    )

    const fetchInvoices = async (filters: {
        search_query?: string
        status_filter?: string
        client_id?: number
        date_from?: string
        due_date?: string
        user_id?: number
        page?: number
        per_page?: number
        period_filter?: string
      } = {}) => {
        try {
          loading.value = true
          error.value = null
          const params = new URLSearchParams()
          // Inclure tous les paramètres, même s'ils sont vides ou null
          params.append('search_query', filters.search_query || '')
          params.append('status_filter', filters.status_filter || '')
          params.append('client_id', filters.client_id?.toString() || '')
          params.append('date_from', filters.date_from || '')
          params.append('due_date', filters.due_date || '')
          params.append('user_id', filters.user_id?.toString() || '')
          params.append('page', filters.page?.toString() || '1')
          params.append('per_page', filters.per_page?.toString() || '10')
          params.append('period_filter', filters.period_filter || '')

          // Log de la requête complète pour débogage
          console.log('Request URL with params:', `/invoices?${params.toString()}`)

          const response = await api.get('/invoices', { params })
          console.log('Raw API Response:', response.data)
          if (response.data && typeof response.data === 'object' && Array.isArray(response.data.data)) {
            invoices.value = {
              data: response.data.data,
              meta: response.data.meta,
              links: response.data.links
            }
          } else {
            throw new Error('Structure de réponse inattendue de l’API')
          }
          currentPage.value = filters.page || 1
          perPage.value = filters.per_page || 10
        } catch (err: any) {
          error.value = err.response?.data?.message || 'Erreur lors du chargement des factures'
          console.error('API Error:', err.response?.data)
          if (err.response?.status === 403) {
            error.value = 'Vous n\'avez pas l\'autorisation d\'appliquer ce filtre.'
          }
        } finally {
          loading.value = false
        }
      }

    /* const fetchInvoices = async (filters: {
        search_query?: string
        status_filter?: string
        client_id?: number
        date_from?: string
        due_date?: string
        user_id?: number
        page?: number
        per_page?: number
        period_filter?: string
      } = {}) => {
        try {
          loading.value = true
          error.value = null
          const params = new URLSearchParams()
          if (filters.search_query) params.append('search_query', filters.search_query)
          if (filters.status_filter) params.append('status_filter', filters.status_filter)
          if (filters.client_id) params.append('client_id', filters.client_id.toString())
          if (filters.date_from) params.append('date_from', filters.date_from)
          if (filters.due_date) params.append('due_date', filters.due_date)
          if (filters.user_id) params.append('user_id', filters.user_id.toString())
          if (filters.page) params.append('page', filters.page.toString())
          if (filters.per_page) params.append('per_page', filters.per_page.toString())
          if (filters.period_filter) params.append('period_filter', filters.period_filter)

          const response = await api.get('/invoices', { params })
          console.log('API Response:', response.data)
          if (response.data && Array.isArray(response.data.data)) {
            invoices.value = response.data
          } else {
            throw new Error('Structure de réponse inattendue de l’API')
          }
          currentPage.value = filters.page || 1
          perPage.value = filters.per_page || 10
        } catch (err: any) {
          error.value = err.response?.data?.message || 'Erreur lors du chargement des factures'
          console.error('API Error:', err.response?.data)
          if (err.response?.status === 403) {
            error.value = 'Vous n\'avez pas l\'autorisation d\'appliquer ce filtre.'
          }
        } finally {
          loading.value = false
        }
      } */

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
        //toastStore.handleApiResponse(response);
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
          const index = invoices.value.data.findIndex(inv => inv.id === id)
          if (index !== -1) {
            invoices.value.data[index] = updatedInvoice as Invoice
          }
          if (currentInvoice.value?.id === id) {
            currentInvoice.value = updatedInvoice as Invoice
          }
          //toastStore.handleApiResponse(response);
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
        invoices.value.data = invoices.value.data.filter(inv => inv.id !== id)
        invoices.value.meta.total -= 1
        if (currentInvoice.value?.id === id) {
          currentInvoice.value = null
        }
        return true
        //toastStore.handleApiResponse(response);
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
          recipient_type: 'client',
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

    const markAsSent = async (id: number): Promise<boolean> => {
      try {
        loading.value = true
        error.value = null
        const response = await updateInvoice(id, { status: 'sent' })
        if (response) return true
        throw new Error('Échec de la mise à jour du statut')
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
        const response = await updateInvoice(id, { status: 'paid' })
        if (response) return true
        throw new Error('Échec de la mise à jour du statut')
      } catch (err: any) {
        error.value = err.message || 'Erreur lors de la mise à jour du statut'
        return false
      } finally {
        loading.value = false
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
      fetchInvoices,
      fetchInvoice,
      createInvoice,
      updateInvoice,
      deleteInvoice,
      generatePDF,
      sendInvoiceByEmail,
      downloadPDF,
      sendEmail,
      exportReport,
      markAsSent,
      markAsPaid,
      calculateTaxes
    }
  })