
import { ref } from 'vue'
import { useExpenseStore } from '../stores/expenses'
import { getImageRealUrl } from '../services/api'

export function useExpenseView() {
  const expenseStore = useExpenseStore()
  const showCameraModal = ref(false)
  const showReceiptModal = ref(false)
  const selectedReceipt = ref<{ url: string; description: string } | null>(null)

  const handleFileUpload = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
      expenseStore.processReceiptOCR(file)
    }
  }

  const viewReceipt = (expense: any) => {

      console.log('Modal triggered:', { showReceiptModal, selectedReceipt })
    if (expense.picture_path) {
      selectedReceipt.value = {
        url: getImageRealUrl(expense.picture_path),
        description: expense.description || 'Reçu'
      }
      showReceiptModal.value = true
    }
  }

  const deleteExpense = async (expense: any) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la dépense "${expense.description}" ?`)) {
      await expenseStore.deleteExpense(expense.id)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatCurrency = (amount: number, currency?: string) => {
    const safeCurrency = currency || '' 
    try {
      return new Intl.NumberFormat('fr-CA', {
        style: 'currency',
        currency: safeCurrency
      }).format(amount)
    } catch (error) {
      console.error('Erreur de formatage de devise:', error)
      return `${amount} ${safeCurrency}` 
    }
  }

  return {
    showCameraModal,
    showReceiptModal,
    selectedReceipt,
    handleFileUpload,
    viewReceipt,
    deleteExpense,
    formatDate,
    formatCurrency
  }
}