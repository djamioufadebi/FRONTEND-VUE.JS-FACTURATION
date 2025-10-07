import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'
import { useToastStore } from '../stores/toast';

export interface Expense {
  id: number
  description: string
  amount: number
  category: string
  supplier?: string
  currency: string
  invoice_number: '',
  total_net: number,
  total_ttc: number,
  payment_methode: '',
  total_taxes: number,
  invoice_date: string
  picture_path?: string | any
  ocr_raw_data?: string
  notes?: string
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'rejected'
  created_at: string
  updated_at: string
  user_id: number
  picture?: string | null;
  user?: {
    id: number
    first_name: string
    last_name: string
    email: string
  }
}

export interface ExpenseCategory {
  id: string
  name: string
  color: string
}

export interface ExpenseHistory {
  month: string
  category: string
  total_amount: number
  expense_count: number
}

export const useExpenseStore = defineStore('expenses', () => {
  const expenses = ref<Expense[]>([])
  const currentExpense = ref<Expense | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const ocrLoading = ref(false)
  const history = ref<ExpenseHistory[]>([])
  const toastStore = useToastStore();

  // État pour la pagination
  const pagination = ref({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });

  const aggregates = ref({
    total_amount: 0,
    average_amount: 0,
  });

  // Total expenses across all results (from API aggregates when available),
  // fallback to summing current in-memory expenses
  const totalExpenses = computed(() => {
    const agg = Number(aggregates.value?.total_amount ?? 0)
    if (!isNaN(agg) && agg > 0) return agg
    return expenses.value.reduce((sum, expense) => sum + (expense.amount || 0), 0)
  })

  // --- MODIFICATION 1 : DÉFINIR L'ÉTAT PAR DÉFAUT DU FORMULAIRE ---
  const defaultFormData = {
    description: '',
    
    amount: 0,
    category: '',
    invoice_date: '',
    currency: 'USD',
    supplier: '',
    status: 'pending',
    notes: '',
    invoice_number: '',
    total_net: 0,
    total_ttc: 0,
    payment_methode: '',
    total_taxes: 0,
   
    picture: null as File | null
  };

  const formData = ref({ ...defaultFormData });

  // --- MODIFICATION 2 : CRÉER LA FONCTION DE RÉINITIALISATION ---
  const resetFormData = () => {
    formData.value = { ...defaultFormData };
  };

  const categories: ExpenseCategory[] = [
    { id: 'office', name: 'Bureau', color: 'bg-blue-100 text-blue-800' },
    { id: 'transport', name: 'Transport', color: 'bg-green-100 text-green-800' },
    { id: 'meals', name: 'Repas', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'equipment', name: 'Équipement', color: 'bg-purple-100 text-purple-800' },
    { id: 'software', name: 'Logiciels', color: 'bg-indigo-100 text-indigo-800' },
    { id: 'marketing', name: 'Marketing', color: 'bg-pink-100 text-pink-800' },
    { id: 'training', name: 'Formation', color: 'bg-orange-100 text-orange-800' },
    { id: 'other', name: 'Autre', color: 'bg-gray-100 text-gray-800' }
  ]

  const expensesCount = computed(() => pagination.value.total);
  
  const totalExpensesOnPage = computed(() => expenses.value.reduce((sum, expense) => sum + (expense.amount || 0), 0));

  const expensesByCategory = computed(() => {
    if (!expenses.value) return []
    const grouped = expenses.value.reduce((acc, expense) => {
      if (!acc[expense.category]) acc[expense.category] = []
      acc[expense.category].push(expense)
      return acc
    }, {} as Record<string, Expense[]>)
    return Object.entries(grouped).map(([category, expenseList]) => ({
      category,
      categoryName: categories.find(c => c.id === category)?.name || category,
      expenses: expenseList,
      total: expenseList.reduce((sum, exp) => sum + exp.amount, 0)
    }))
  })

  // Accept both signatures: fetchExpenses(page, filters) or fetchExpenses(filters)
  const fetchExpenses = async (
    pageOrFilters: number | Record<string, any> = 1,
    maybeFilters: Record<string, any> = {}
  ) => {
    try {
      loading.value = true
      error.value = null
      let page = 1
      let filters: Record<string, any> = {}
      if (typeof pageOrFilters === 'number') {
        page = pageOrFilters
        filters = maybeFilters || {}
      } else if (pageOrFilters && typeof pageOrFilters === 'object') {
        filters = pageOrFilters
      }

      const response = await api.get('/expenses', {
        params: {
          page,
          ...filters
        }
      })

       expenses.value = response.data.data.map((expense: any) => ({
        ...expense,
        amount: parseFloat(expense.amount) 
      }));
      
      pagination.value = {
        currentPage: response.data.meta.current_page,
        lastPage: response.data.meta.last_page,
        perPage: response.data.meta.per_page,
        total: response.data.meta.total,
      }

      if (response.data.aggregates) {
        aggregates.value = response.data.aggregates;
      }
      history.value = Array.isArray(response.data.history) ? response.data.history : []
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des dépenses'
      expenses.value = []
    } finally {
      loading.value = false
    }
  }

  const fetchExpense = async (id: number | string) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/expenses/${id}`)
      if (response.data.data) {
        currentExpense.value = {
          id: response.data.data.id,
          description: response.data.data.description,
          amount: parseFloat(response.data.data.amount),
          currency: response.data.data.currency,
          category: response.data.data.category,
          invoice_date: response.data.data.invoice_date || new Date().toISOString().split('T')[0],
          supplier: response.data.data.supplier || '',
          status: response.data.data.status,
          notes: response.data.data.notes || '',
          invoice_number: response.data.data.invoice_number || '',
          total_net: parseFloat(response.data.data.total_net) || 0,
          total_ttc: parseFloat(response.data.data.total_ttc) || 0,
          payment_methode: response.data.data.payment_methode || '',
          total_taxes: parseFloat(response.data.data.total_taxes) || 0,
          created_at: response.data.data.created_at,
          updated_at: response.data.data.updated_at,
          picture_path: response.data.data.picture_path || response.data.data.picture || '',
          ocr_raw_data: response.data.data.ocr_raw_data || null,
          user_id: response.data.data.user_id,
          user: response.data.data.user || { id: 0, first_name: '', last_name: '', email: '' }
        }
      } else {
        error.value = 'Données invalides reçues de l\'API'
        currentExpense.value = null
      }
      return response.data.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de la dépense'
      currentExpense.value = null
      return null
    } finally {
      loading.value = false
    }
  }

  const createExpense = async () => {
    try {
      loading.value = true
      error.value = null
      const formDataToSend = new FormData()
      Object.entries(formData.value).forEach(([key, value]) => {
        if (value instanceof File) {
          formDataToSend.append(key, value)
        } else if (value !== null && value !== undefined) {
          formDataToSend.append(key, value.toString())
        }
      })

      console.log('Sending create request with data:', formDataToSend)

      const response = await api.post('/expenses', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      expenses.value.push(response.data.data)
      console.log('Expense created successfully:', response.data.data)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la création de la dépense'
      return null
    } finally {
      loading.value = false
    }
  }

    const updateExpense = async (id: number, expenseData: Partial<Expense>) => {
        try {
        loading.value = true
        error.value = null
        console.log('Sending update request for expense ID:', id, 'with data:', expenseData)

        const filteredData = Object.fromEntries(
            Object.entries(expenseData).filter(([key]) =>
            ['description', 'amount', 'invoice_date', 'category', 'supplier', 'notes', 'currency'].includes(key)
            )
        )

        let headers = { 'Content-Type': 'application/json' }
        if (expenseData.picture_path instanceof File || expenseData.picture_path instanceof Blob) {
            filteredData.picture_path = expenseData.picture_path
            headers = { 'Content-Type': 'multipart/form-data' }
        }

        console.log('Filtered data sent:', filteredData)

        const response = await api.put(`/expenses/${id}`, filteredData, { headers })
        const updatedExpense = response.data.data

        console.log('API response:', updatedExpense)

        if (!updatedExpense || !('id' in updatedExpense)) {
            throw new Error('Réponse API invalide: données de dépense manquantes')
        }

        const index = expenses.value.findIndex(e => e.id === id)
        if (index !== -1) {
            expenses.value[index] = updatedExpense
        }
        if (currentExpense.value?.id === id) {
            currentExpense.value = updatedExpense
        }

        return updatedExpense
        } catch (err: any) {
        error.value = err.response?.data?.message || err.message || 'Erreur lors de la mise à jour de la dépense'
        console.error('Update failed:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status,
            errors: err.response?.data?.errorsList
        })
        return null
        } finally {
        loading.value = false
        }
    }


  const deleteExpense = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      await api.delete(`/expenses/${id}`)
      expenses.value = expenses.value.filter(e => e.id !== id)
      if (currentExpense.value?.id === id) currentExpense.value = null
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de la dépense'
      return false
    } finally {
      loading.value = false
    }
  }

  const processReceiptOCR = async (imageFile: File) => {
    try {
      ocrLoading.value = true
      error.value = null
      const formDataToSend = new FormData()
      formDataToSend.append('picture', imageFile)
      const response = await api.post('/expenses/ocr', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      console.log('OCR extrait:', response.data.data)

      if (response.data.success) {
        toastStore.showToast("Donnée extraite avec succès", "success");
        if (!formData.value) {
          formData.value = {
            description: '',
            amount: 0,
            category: '',
            invoice_date: new Date().toISOString().split('T')[0],
            currency: 'USD',
            supplier: '',
            status: 'pending',
            notes: '',
            invoice_number: '',
            total_net: 0,
            total_ttc: 0,
            payment_methode: '',
            total_taxes: 0,
            
            picture: null as File | null
          }
        }
        formData.value.supplier = response.data.data.supplier || ''
        formData.value.amount = response.data.data.amount || 0
        formData.value.currency = response.data.data.currency || 'USD'
        formData.value.invoice_date = response.data.data.invoice_date || new Date().toISOString().split('T')[0]
        formData.value.description = response.data.data.description || ''
        formData.value.category = response.data.data.category || ''
        formData.value.notes = response.data.data.notes || ''
        formData.value.status = response.data.data.status || 'pending'
        formData.value.picture = imageFile
        formData.value.invoice_number = response.data.data.invoice_number || ''
        formData.value.total_net = response.data.data.total_net || 0
        formData.value.total_ttc = response.data.data.total_ttc || 0
        formData.value.payment_methode = response.data.data.payment_methode || ''
      } else {
        error.value = response.data.message || 'Aucune donnée extraite.'
      }

      return response.data
    } catch (err: any) {
      console.error('Erreur API OCR:', err.response ? err.response.data : err.message)
      error.value = err.response?.data?.message || 'Erreur lors de l\'analyse de la facture'
      return null
    } finally {
      ocrLoading.value = false
    }
  }

  const getCategoryInfo = (categoryId: string) => {
    return categories.find(c => c.id === categoryId) || categories[categories.length - 1]
  }

  return {
    expenses,
    currentExpense,
    loading,
    error,
    ocrLoading,
    history,
    resetFormData,
    categories,
    pagination,
    expensesCount,
    // totalExpenses,
    expensesByCategory,
    formData,
    fetchExpenses,
    fetchExpense,
    createExpense,
    updateExpense,
    deleteExpense,
    processReceiptOCR,
    getCategoryInfo,
    aggregates,
    totalExpensesOnPage,
    totalExpenses
  }
})


