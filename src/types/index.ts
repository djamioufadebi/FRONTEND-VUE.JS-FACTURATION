export * from './timesheet'
export * from './invoice'

export interface Client {
  id: number
  name?: string
  email?: string
  phone?: string
  address?: string
  house_number?: string
  additional_address?: string
  spontaneous?: boolean
  user_id?: number | null
  hourly_rate?: number | null
  default_weekly_working_hours?: number
  weekly_working_hours?: number
  contract_start_date?: string
  contract_end_date?: string
  city?: string
  postal_code?: string
  currency?: string
  country?: string
  status?: string
  type?: string
  created_at?: string
  updated_at?: string
  invoices_count?: number
  timesheets_count?: number
  hourly_rate_formatted?: string
  invoices?: any[]
  user?: any
}

export interface User {
  id: number
  first_name?: string
  last_name?: string
  email?: string
  password?: string
  accountant_email?: string
  is_active?: boolean
  dashboard_preferences?: any
  roles?: string
  status?: string
  created_at?: string
  updated_at?: string
}