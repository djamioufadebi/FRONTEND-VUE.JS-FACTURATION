export interface TimesheetEntry {
  id?: number;
  date?: string;
  start_time?: string;
  end_time?: string;
  duration?: number; // in minutes
  hours?: number;
  total?: number;
  hourly_rate?: number;
  description?: string;
  project_id?: number;
  project_name?: string;
  client_id?: number;
  user_id?: number | null;
  status?: string;
  is_billable?: boolean;
  timesheet_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TimesheetFilter {
  start_date?: string;
  end_date?: string;
  client_id?: number;
  user_id?: number;
  status?: string;
}

export interface TimesheetUpdatePayload {
  id: number;
  status?: string;
  is_billable?: boolean;
  // Include other fields that can be updated
  [key: string]: any;
}
