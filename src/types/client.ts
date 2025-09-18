// export interface Client {
//     id: number;
//     name: string;
//     email: string;
//     phone?: string;
//     address?: string;
//     house_number?: string;
//     additional_address?: string;
//     status?: 'active' | 'inactive';
//     spontaneous: boolean;
//     user_id?: number;
//     user?: {
//       id: number;
//       first_name: string;
//       last_name: string;
//       email: string;
//       accountant_email: string;
//       is_active: boolean;
//       created_at: string;
//       updated_at: string;
//       roles: string[];
//       permissions: string[];
//     };
//     hourly_rate?: number;
//     weekly_working_hours?: number;
//     currency?: string;
//     contract_start_date?: string;
//     contract_end_date?: string;
//     city?: string;
//     postal_code?: string;
//     country?: string;
//     type?: 'person' | 'company' | 'other';
//     created_at: string;
//     updated_at: string;
//     invoices_count?: number;
//     timesheets_count?: number;
//     hourly_rate_formatted?: string;
//     invoices?: Invoice[];
//   }

//   export interface Invoice {
//     id: number;
//     invoice_number: string;
//     total_ht: number;
//     total_ttc: number;
//     issue_date: string;
//     due_date: string;
//     spontaneous: number;
//     status: 'draft' | 'sent' | 'paid' | 'overdue';
//     client_id: number;
//     user_id: number;
//   }

//   export interface Filters {
//     searchQuery: string;
//     statusFilter: string;
//     dateFilter: string;
//     contractDateFilter?: string;
//     contractEndDateFilter?: string;
//     hourlyRateFilter: number | null;
//     currencyFilter?: string;
//     cityFilter?: string;
//     houseNumberFilter?: string;
//     additionalAddressFilter?: string;
//     spontaneousFilter?: boolean;
//     postalCodeFilter?: string;
//     countryFilter?: string;
//     typeFilter?: string;
//   }

//   export interface PaginationMeta {
//     current_page: number;
//     last_page: number;
//     total: number;
//     perPage: number;
//   }

export interface Client {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  house_number?: string;
  additional_address?: string;
  status?: 'active' | 'inactive';
  spontaneous: boolean;
  user_id?: number;
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    accountant_email: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    roles: string[];
    permissions: string[];
  };
  hourly_rate?: number | null;
  weekly_working_hours?: number | null;
  currency?: string;
  contract_start_date?: string | null;
  contract_end_date?: string | null;
  city?: string;
  postal_code?: string;
  country?: string;
  type?: 'person' | 'company' | 'other';
  created_at: string;
  updated_at: string;
  invoices_count?: number;
  timesheets_count?: number;
  hourly_rate_formatted?: string;
  invoices?: Invoice[];
}

export interface Invoice {
  id: number;
  invoice_number: string;
  total_ht: number;
  total_ttc: number;
  issue_date: string;
  due_date: string;
  spontaneous: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  client_id: number;
  user_id: number;
}

export interface Filters {
  searchQuery: string;
  statusFilter: string;
  dateFilter: string;
  contractDateFilter?: string;
  contractEndDateFilter?: string;
  hourlyRateFilter: number | null;
  currencyFilter?: string;
  cityFilter?: string;
  houseNumberFilter?: string;
  additionalAddressFilter?: string;
  spontaneousFilter?: boolean;
  postalCodeFilter?: string;
  countryFilter?: string;
  typeFilter?: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  total: number;
  perPage: number;
}
