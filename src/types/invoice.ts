import { ref } from "vue"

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

    export interface PaginationMeta {
        total: number
        per_page: number
        current_page: number
        links?: any[]
    }

    export interface InvoiceFilters {
        start_date?: string
        end_date?: string
        issue_date?: string
        due_date?: string
        client_id?: string
        user_id?: string
        status?: string
        min_amount?: string
        max_amount?: string
        type?: string
        per_page?: string
        sort_by?: string
        sort_order?: string
    }

    const filters = ref<InvoiceFilters>({
        start_date: '',
        end_date: '',
        issue_date: '',
        due_date: '',
        client_id: '',
        user_id: '',
        status: '',
        min_amount: '',
        max_amount: '',
        type: '',
        per_page: '10',
        sort_by: 'issue_date',
        sort_order: 'desc',
    })

  export default {
    filters
  }

