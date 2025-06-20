/* import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface Expense {
  id: number
  description: string
  amount: number
  category: string
  supplier?: string
  currency: string
  invoice_date: string
  picture_path?: string
  ocr_raw_data?: string
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'rejected'
  created_at: string
  updated_at: string
  user_id: number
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

  const expensesCount = computed(() => expenses.value.length)
  const totalExpenses = computed(() => expenses.value.reduce((sum, expense) => sum + expense.amount, 0))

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

  const fetchExpenses = async (filters: Record<string, any> = {}) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/expenses', { params: filters })
      // Vérification de la structure de la réponse
      expenses.value = Array.isArray(response.data.data) ? response.data.data : []
      history.value = Array.isArray(response.data.history) ? response.data.history : []
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des dépenses'
      expenses.value = [] // Réinitialisation en cas d'erreur
    } finally {
      loading.value = false
    }
  }

  const fetchExpense = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/expenses/${id}`)
      currentExpense.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de la dépense'
      return null
    } finally {
      loading.value = false
    }
  }

  const createExpense = async (expenseData: Partial<Expense>) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.post('/expenses', expenseData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      expenses.value.push(response.data.data)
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
      const response = await api.put(`/expenses/${id}`, expenseData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const index = expenses.value.findIndex(e => e.id === id)
      if (index !== -1) expenses.value[index] = response.data.data
      if (currentExpense.value?.id === id) currentExpense.value = response.data.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la dépense'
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
      const formData = new FormData()
      formData.append('receipt', imageFile)
      const response = await api.post('/expenses/ocr', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return response.data
    } catch (err: any) {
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
    categories,
    expensesCount,
    totalExpenses,
    expensesByCategory,
    fetchExpenses,
    fetchExpense,
    createExpense,
    updateExpense,
    deleteExpense,
    processReceiptOCR,
    getCategoryInfo
  }
}) */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'
import Tesseract from 'tesseract.js'

export interface Expense {
  id: number
  description: string
  amount: number
  category: string
  supplier?: string
  currency: string
  invoice_date: string
  picture_path?: string
  ocr_raw_data?: string
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'rejected'
  created_at: string
  updated_at: string
  user_id: number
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
  
  const formData = ref({
    description: '',
    amount: 0,
    category: '',
    invoice_date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    supplier: '',
    status: '',
    notes: '',
    picture: null as File | null
  })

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

  const expensesCount = computed(() => expenses.value.length)
  const totalExpenses = computed(() => expenses.value.reduce((sum, expense) => sum + expense.amount, 0))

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

  const fetchExpenses = async (filters: Record<string, any> = {}) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get('/expenses', { params: filters })
      expenses.value = Array.isArray(response.data.data) ? response.data.data : []
      history.value = Array.isArray(response.data.history) ? response.data.history : []
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des dépenses'
      expenses.value = []
    } finally {
      loading.value = false
    }
  }

  const fetchExpense = async (id: number) => {
    try {
      loading.value = true
      error.value = null
      const response = await api.get(`/expenses/${id}`)
      currentExpense.value = response.data
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement de la dépense'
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

      const response = await api.post('/expenses', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      expenses.value.push(response.data.data)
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
      const response = await api.put(`/expenses/${id}`, expenseData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const index = expenses.value.findIndex(e => e.id === id)
      if (index !== -1) expenses.value[index] = response.data.data
      if (currentExpense.value?.id === id) currentExpense.value = response.data.data
      console.log('Expense updated:', response.data.data)
      return response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de la dépense'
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
        if (!formData.value) {
          formData.value = {
            description: '',
            amount: 0,
            category: '',
            invoice_date: new Date().toISOString().split('T')[0],
            currency: 'USD',
            supplier: '',
            status: '',
            notes: '',
            picture: null as File | null
          }
        }
        // Mettre à jour formData avec les données OCR
        formData.value.supplier = response.data.data.supplier || ''
        formData.value.amount = response.data.data.amount || 0
        formData.value.currency = response.data.data.currency || 'USD'
        formData.value.invoice_date = response.data.data.invoice_date || new Date().toISOString().split('T')[0]
        formData.value.description = response.data.data.description || ''
        formData.value.picture = imageFile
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

  /* const processReceiptOCR = async (imageFile: File) => {
    try {
      ocrLoading.value = true
      error.value = null
      const formData = new FormData()
      formData.append('picture', imageFile) 
      const response = await api.post('/expenses/ocr', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (response.data.success) {
        console.log('OCR extrait:', response.data.data)

        formData.value.supplier = response.data.data.supplier
        formData.value.amount = response.data.data.amount
        formData.value.currency = response.data.data.currency
        formData.value.invoice_date = response.data.data.invoice_date
        formData.value.description = response.data.data.description
        formData.value.picture = imageFile // Garder le fichier pour la soumission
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
  } */
  /* OCR SUR LE FRONT */
  /* const processReceiptOCRClient = async (imageFile: File) => {
  try {
    ocrLoading.value = true
    error.value = null
    const result = await Tesseract.recognize(imageFile, 'eng', {
      logger: m => console.log(m)
    })
    const ocrData = parseOcrResult(result.data.text) // Fonction personnalisée pour extraire (supplier, amount, etc.)
    formData.value.supplier = ocrData.supplier || ''
    formData.value.amount = ocrData.amount || 0
    formData.value.currency = ocrData.currency || 'USD'
    formData.value.invoice_date = ocrData.invoice_date || new Date().toISOString().split('T')[0]
    formData.value.description = ocrData.description || ''
    return { success: true, data: ocrData }
  } catch (err) {
    error.value = 'Erreur lors de l\'analyse de la facture côté client'
    return null
  } finally {
    ocrLoading.value = false
  }
}

// Exemple simplifié de parseOcrResult (à adapter selon le format OCR)
const parseOcrResult = (text: string) => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l)
  return {
    supplier: lines.find(l => l.includes('Supplier'))?.split(':')[1] || 'Inconnu',
    amount: parseFloat(lines.find(l => l.match(/\d+\.\d{2}/)) || '0.0'),
    currency: 'USD', // À extraire si présent
    invoice_date: lines.find(l => l.match(/\d{4}-\d{2}-\d{2}/)) || new Date().toISOString().split('T')[0],
    description: lines.join(' ').substring(0, 1000) // Limite à 1000 caractères
  }
} */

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
    categories,
    expensesCount,
    totalExpenses,
    expensesByCategory,
    formData, 
    fetchExpenses,
    fetchExpense,
    createExpense,
    updateExpense,
    deleteExpense,
    processReceiptOCR,
    getCategoryInfo
  }
})