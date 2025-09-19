export * from './timesheet'
export * from './invoice'

// Use the canonical Client interface definition without re-exporting conflicting names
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
  status?: string
  created_at?: string
  updated_at?: string
}