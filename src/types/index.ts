import { CompanyDetail } from '../stores/company'

export * from './timesheet'
export * from './invoice'

export type { Client } from './client'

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
  company_detail?: CompanyDetail
  status?: string
  created_at?: string
  updated_at?: string
}