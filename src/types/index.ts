export interface Client {
  contract_start_date(contract_start_date: any): unknown
  id: number
  name?: string
  email?: string
  phone?: string
  address?: string
  user_id?: number | null
  hourly_rate?: number | null
  default_weekly_working_hours?: number
  weekly_working_hours?: number
  city?: string
  postal_code?: string
  currency?: string
  country?: string
  status?: string
  type?: string
  created_at?: string
  updated_at?: string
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