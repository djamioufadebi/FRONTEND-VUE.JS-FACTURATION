export interface Client {
    id: number;
    type: 'person' | 'company' | 'other' | '';
    name: string;
    email: string;
    phone?: string;
    hourly_rate?: number;
    currency?: string;
    contract_start_date?: string;
    contract_end_date?: string;
    weekly_working_hours?: number;
    status: 'active' | 'inactive' | '';
    address?: string;
    city?: string;
    postal_code?: string;
    country?: string;
    created_at: string;
    updated_at: string;
    invoices?: Invoice[];
  }

  export interface Invoice {
    id: number;
    number: string;
    amount: number;
    status: 'draft' | 'sent' | 'paid' | 'overdue';
    created_at: string;
  }