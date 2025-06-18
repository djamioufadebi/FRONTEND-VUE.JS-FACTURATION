export interface Client {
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