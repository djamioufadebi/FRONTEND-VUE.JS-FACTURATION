import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useExpenseStore } from '../stores/expenses'
import type { Expense } from '../stores/expenses'

export function useExpenseView() {
  const router = useRouter()
  const expenseStore = useExpenseStore()

  const showCameraModal = ref(false)
  const showReceiptModal = ref(false)
  const selectedReceipt = ref<Expense | null>(null)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }

  const handleFileUpload = async (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
      const ocrResult = await expenseStore.processReceiptOCR(file)
      if (ocrResult) {
        showCameraModal.value = false
        router.push({
          path: '/expenses/create',
          query: {
            description: ocrResult.description || '',
            amount: ocrResult.amount || '',
            supplier: ocrResult.supplier || '',
            date: ocrResult.invoice_date || new Date().toISOString().split('T')[0]
          }
        })
      }
    }
  }

  const viewReceipt = (expense: Expense) => {
    selectedReceipt.value = expense
    showReceiptModal.value = true
  }

  const deleteExpense = async (expense: Expense) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la dépense "${expense.description}" ?`)) {
      await expenseStore.deleteExpense(expense.id)
    }
  }

  return {
    showCameraModal,
    showReceiptModal,
    selectedReceipt,
    formatDate,
    formatCurrency,
    handleFileUpload,
    viewReceipt,
    deleteExpense
  }
}