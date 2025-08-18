import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'
import { startOfWeek, endOfWeek, addDays, format, subWeeks, addWeeks } from 'date-fns'
import { fr } from 'date-fns/locale'

export interface TimesheetEntry {
  id?: number
  timesheet_id?: number
  client_id: number
  user_id?: number | null
  date: string
  project_name?: string
  description?: string
  hours: number
  hourly_rate: number
  total: number
  is_billable: boolean
  status: string
  start_time?: string
  end_time?: string
}

export interface Timesheet {
  id: number
  user_id: number
  user: User
  client_id: number
  client: Client
  date: string
  hours: string
  start_time?: string
  end_time?: string
  description?: string
  global_comment?: string
  status: 'draft' | 'pending' | 'submitted' | 'approved' | 'rejected' | 'invoiced'
  is_billable: boolean
  invoiced: boolean
  created_at: string
  updated_at: string | null
  total_hours: number
  total_billable_hours: number
  total_amount: number
  entries: TimesheetEntry[]
}

export interface QuickInvoice {
  id?: number
  client_id: number
  amount: number
  description: string
  due_date: string
}

export interface TimesheetInput {
  client_id: number
  date: string
  hours: number
  description?: string
  global_comment?: string
  status: string
  start_time?: string
  end_time?: string
  is_billable: boolean
  entries: TimesheetEntry[]
}

export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  accountant_email?: string
  is_active: boolean
  created_at: string
  updated_at: string
  roles: string[]
  permissions: string[]
}

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  address: string
  user_id: number
  hourly_rate: string
  currency: string
  contract_start_date: string
  contract_end_date: string | null
  city: string
  postal_code: string
  country: string
  type: string | null
  status: string
  weekly_working_hours: number
  created_at: string
  updated_at: string
  hourly_rate_formatted: string
}



export interface WeeklyTimesheet {
  week_start: string
  week_end: string
  global_comment?: string
  status: string
  entries: TimesheetEntry[]
  total_hours: number
  total_amount: number
}

export const useTimesheetStore = defineStore('timesheets', () => {
  const timesheets = ref<Timesheet[]>([])
  const weeklyTimesheets = ref<WeeklyTimesheet[]>([])
  const currentWeek = ref(new Date())
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)
  const selectedTimesheet = ref<Timesheet | null>(null)
  const currentPage = ref(1)
  const perPage = ref(10)

  const currentWeekStart = computed(() => startOfWeek(currentWeek.value, { weekStartsOn: 1 }))
  const currentWeekEnd = computed(() => endOfWeek(currentWeek.value, { weekStartsOn: 1 }))

  const totalHoursThisWeek = computed(() => timesheets.value.reduce((sum, t) => sum + parseFloat(t.hours || '0'), 0))
  const totalBillableHoursThisWeek = computed(() => timesheets.value.filter(t => t.is_billable).reduce((sum, t) => sum + parseFloat(t.hours || '0'), 0))
  const totalAmountThisWeek = computed(() => timesheets.value.reduce((sum, t) => {
    const amount = typeof t.total_amount === 'string' ? parseFloat(t.total_amount) || 0 : t.total_amount || 0
    return sum + amount
  }, 0))

  const weekDays = computed(() => {
    const days = []
    let current = currentWeekStart.value
    for (let i = 0; i < 7; i++) {
      const dayDate = addDays(current, i)
      days.push({
        date: format(dayDate, 'yyyy-MM-dd'),
        label: format(dayDate, 'EEEE dd', { locale: fr }),
        dayName: format(dayDate, 'EEEE', { locale: fr }),
        shortName: format(dayDate, 'EEE', { locale: fr }),
        dayNumber: format(dayDate, 'dd'),
        isWeekend: dayDate.getDay() === 0 || dayDate.getDay() === 6
      })
    }
    return days
  })

  const currentWeekEntries = computed(() => {
    const entries: { [key: string]: Timesheet[] } = {}
    weekDays.value.forEach(day => {
      entries[day.date] = timesheets.value.filter(t => t.date === day.date)
    })
    return entries
  })

  const weeklyTotal = computed(() => Object.values(currentWeekEntries.value).reduce((sum, timesheets) => sum + timesheets.reduce((acc, t) => acc + parseFloat(t.hours || '0'), 0), 0))

  const weeklyTotalByClient = computed(() => {
    if (!timesheets.value.length) return {}
    const totals: { [key: number]: { hours: number; amount: number; client_name: string } } = {}
    timesheets.value.forEach(timesheet => {
      const clientId = timesheet.client_id
      if (!totals[clientId]) {
        totals[clientId] = { hours: 0, amount: 0, client_name: timesheet.client.name }
      }
      totals[clientId].hours += parseFloat(timesheet.hours || '0')
      totals[clientId].amount += typeof timesheet.total_amount === 'string' ? parseFloat(timesheet.total_amount) || 0 : timesheet.total_amount || 0
    })
    return totals
  })

  const fetchTimesheets = async (filters: { date_from?: string; date_to?: string; status?: string; page?: number; limit?: number; client_id?: number; is_billable?: boolean; description?: string; global_comment?: string; start_time?: string; end_time?: string; sort_by?: string; sort_order?: string; per_page?: number } = {}) => {
    loading.value = true;
    error.value = null;
    try {
      const params = new URLSearchParams({
        page: filters.page?.toString() || currentPage.value.toString(),
        per_page: filters.per_page?.toString() || perPage.value.toString(),
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== undefined))
      });
      const response = await api.get(`/timesheets?${params.toString()}`);
      console.log('API response for fetchTimesheets:', response.data);
      if (response.data && Array.isArray(response.data.data)) {
        timesheets.value = response.data.data.map((t: Timesheet) => ({
          ...t,
          total_amount: typeof t.total_amount === 'string' ? parseFloat(t.total_amount) || 0 : t.total_amount || 0
        }));
        if (response.data.meta) {
          currentPage.value = response.data.meta.current_page || currentPage.value;
          perPage.value = response.data.meta.per_page || perPage.value;
        }
      } else {
        timesheets.value = [];
        console.warn('Unexpected response format for timesheets', response.data);
      }
    } catch (err: any) {
      console.log('Error fetching timesheets', { error: err.response?.data });
      error.value = err.response?.data?.message || 'Erreur lors du chargement des feuilles de temps';
      timesheets.value = [];
    } finally {
      loading.value = false;
    }
  };

  const fetchTimesheet = async (id: number): Promise<Timesheet | null> => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get(`/timesheets/${id}`)
      console.log('API response for fetchTimesheet:', response.data)
      const data = response.data
      if (data && 'id' in data) {
        selectedTimesheet.value = {
          ...data,
          total_amount: typeof data.total_amount === 'string' ? parseFloat(data.total_amount) || 0 : data.total_amount || 0
        }
        return selectedTimesheet.value
      }
      throw new Error('Invalid timesheet data')
    } catch (err: any) {
      console.log('Error fetching timesheet', { error: err.response?.data, timesheetId: id })
      error.value = err.response?.data?.message || `Erreur lors de la récupération de la feuille de temps #${id}`
      selectedTimesheet.value = null
      return null
    } finally {
      loading.value = false
    }
  }

  const fetchWeeklyTimesheets = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/timesheets/weekly')
      console.log('API response for fetchWeeklyTimesheets:', response.data)
      weeklyTimesheets.value = Array.isArray(response.data.data) ? response.data.data : []
    } catch (err: any) {
      console.log('Error fetching weekly timesheets', { error: err.response?.data })
      error.value = err.response?.data?.message || 'Erreur lors du chargement des semaines'
      weeklyTimesheets.value = []
    } finally {
      loading.value = false
    }
  }

  const saveEntry = async (entry: TimesheetEntry) => {
    saving.value = true
    error.value = null
    try {
      const method = entry.id ? 'put' : 'post'
      const url = entry.id ? `/timesheets/${entry.timesheet_id}/entries/${entry.id}` : `/timesheets/${entry.timesheet_id}/entries`
      const payload = {
        client_id: entry.client_id,
        date: entry.date,
        project_name: entry.project_name,
        description: entry.description,
        hours: entry.hours,
        hourly_rate: entry.hourly_rate,
        total: entry.total,
        is_billable: entry.is_billable,
        status: entry.status,
        start_time: entry.start_time,
        end_time: entry.end_time
      }
      const response = await api[method](url, payload)
      console.log('SaveEntry response:', response.data)
      await fetchTimesheets({ date_from: currentWeekStart.value.toISOString().split('T')[0], date_to: currentWeekEnd.value.toISOString().split('T')[0] })
      return response.data
    } catch (err: any) {
      console.log('Error saving entry', { error: err.response?.data })
      error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement de l\'entrée'
      return null
    } finally {
      saving.value = false
    }
  }

  const saveBatchEntries = async (timesheets: TimesheetInput[]) => {
    saving.value = true
    error.value = null
    try {
      const payload = timesheets
      const response = await api.post('/timesheets/batch', payload)
      console.log('Batch save response:', response.data)
      await fetchTimesheets({ date_from: currentWeekStart.value.toISOString().split('T')[0], date_to: currentWeekEnd.value.toISOString().split('T')[0] })
      return response.data
    } catch (err: any) {
      console.log('Error saving batch timesheets', { error: err.response?.data })
      error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement des timesheets en masse'
      return null
    } finally {
      saving.value = false
    }
  }

  const copyWeek = async (sourceWeek: Date) => {
    saving.value = true
    error.value = null
    try {
      const payload = {
        source_week: format(sourceWeek, 'yyyy-MM-dd'),
        target_week: format(currentWeekStart.value, 'yyyy-MM-dd')
      }
      const response = await api.post('/timesheets/copy', payload)
      console.log('Copy week response:', response.data)
      await fetchTimesheets({ date_from: currentWeekStart.value.toISOString().split('T')[0], date_to: currentWeekEnd.value.toISOString().split('T')[0] })
      return response.data
    } catch (err: any) {
      console.log('Error copying week', { error: err.response?.data })
      error.value = err.response?.data?.message || 'Erreur lors de la copie de la semaine'
      return null
    } finally {
      saving.value = false
    }
  }

  const deleteEntry = async (entryId: number) => {
    try {
      const entry = timesheets.value.flatMap(t => t.entries || []).find(e => e.id === entryId)
      if (!entry || !entry.timesheet_id) {
        return false
      }
      console.log('Deleting entry with ID:', entryId)
      await api.delete(`/timesheets/${entry.timesheet_id}/entries/${entryId}`)
      await fetchTimesheets({ date_from: currentWeekStart.value.toISOString().split('T')[0], date_to: currentWeekEnd.value.toISOString().split('T')[0] })
      return true
    } catch (err: any) {
      console.log('Error deleting entry', { error: err.response?.data })
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'entrée'
      return false
    }
  }

  const deleteTimesheet = async (timesheetId: number) => {
    try {
      console.log('Deleting timesheet with ID:', timesheetId)
      await api.delete(`/timesheets/${timesheetId}`)
      await fetchTimesheets({ date_from: currentWeekStart.value.toISOString().split('T')[0], date_to: currentWeekEnd.value.toISOString().split('T')[0] })
      return true
    } catch (err: any) {
      console.log('Error deleting timesheet', { error: err.response?.data })
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de la feuille de temps'
      return false
    }
  }

    const generateTimesheetInvoice = async (timesheetId: number, generateOnlyPdf: boolean = false) => {
        loading.value = true;
        error.value = null;
        try {
        const timesheet = timesheets.value.find(t => t.id === timesheetId);
        if (!timesheet) throw new Error('Timesheet not found');

        // Vérifier si le timesheet est déjà facturé
        if (timesheet.invoiced) {
            error.value = 'Une facture a déjà été générée pour ce timesheet.';
            return null;
        }

        console.log('Valeurs brutes de hourly_rate:', timesheet.entries.map(e => e.hourly_rate), 'Client hourly_rate:', timesheet.client.hourly_rate);
        const payload = {
            invoice_number: `INV-${format(new Date(), 'yyyy-MM')}-${timesheetId}`,
            invoice_date: format(new Date(), 'yyyy-MM-dd'),
            client_id: timesheet.client_id.toString(),
            attention: 'Accounts Payable',
            period_start: format(startOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
            period_end: format(endOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
            entries: timesheet.entries.map(entry => {
            const rawRate = entry.hourly_rate.toString();
            const normalizedRate = parseFloat(rawRate.replace(',', '.').replace(/[^0-9.-]+/g, '')) ||
                                    parseFloat(timesheet.client.hourly_rate.replace(',', '.').replace(/[^0-9.-]+/g, '')) || 5.00;
            return {
                date_from: entry.date,
                date_to: entry.date,
                hours: parseFloat(entry.hours.toString().replace(',', '.')) || 0,
                rate: normalizedRate,
            };
            }),
        };

        console.log('Payload envoyé à l\'API:', JSON.stringify(payload, null, 2));
        const response = await api.post(`/timesheets/${timesheetId}/generate-weekly-invoice`, payload, {
            responseType: generateOnlyPdf ? 'blob' : 'json',
        });

        console.log('Réponse de l\'API:', response);
        if (generateOnlyPdf) {
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice_${timesheetId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } else {
            if (response.data && response.data.data && response.data.data.invoice) {
            const invoice = response.data.data.invoice; // Extraire l'objet invoice
            // Mettre à jour l'état local du timesheet
            const updatedTimesheet = timesheets.value.find(t => t.id === timesheetId);
            if (updatedTimesheet) {
                updatedTimesheet.status = 'invoiced';
                updatedTimesheet.invoiced = true;
                updatedTimesheet.entries.forEach(entry => {
                if (entry.is_billable) {
                    entry.status = 'invoiced';
                }
                });
                recalculateTimesheet(updatedTimesheet);
            }
            return invoice; // Retourner l'objet invoice pour succès
            }
        }
        return null;
        } catch (err: any) {
        console.error('Erreur détaillée:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status,
            payload: err.config?.data,
        });
        error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture';
        return null;
        } finally {
        loading.value = false;
        }
    };

/*     const generateTimesheetInvoice = async (timesheetId: number, generateOnlyPdf: boolean = false) => {
    loading.value = true;
    error.value = null;
    try {
        const timesheet = timesheets.value.find(t => t.id === timesheetId);
        if (!timesheet) throw new Error('Timesheet not found');

        // Vérifier si le timesheet est déjà facturé
        if (timesheet.invoiced) {
        error.value = 'Une facture a déjà été générée pour ce timesheet.';
        return null;
        }

        console.log('Valeurs brutes de hourly_rate:', timesheet.entries.map(e => e.hourly_rate), 'Client hourly_rate:', timesheet.client.hourly_rate);

        const payload = {
        invoice_number: `INV-${format(new Date(), 'yyyy-MM')}-${timesheetId}`,
        invoice_date: format(new Date(), 'yyyy-MM-dd'),
        client_id: timesheet.client_id.toString(),
        attention: 'Accounts Payable',
        period_start: format(startOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        period_end: format(endOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        entries: timesheet.entries.map(entry => {
            const rawRate = entry.hourly_rate.toString();
            const normalizedRate = parseFloat(rawRate.replace(',', '.').replace(/[^0-9.-]+/g, '')) ||
                                parseFloat(timesheet.client.hourly_rate.replace(',', '.').replace(/[^0-9.-]+/g, '')) || 5.00;
            return {
            date_from: entry.date,
            date_to: entry.date,
            hours: parseFloat(entry.hours.toString().replace(',', '.')) || 0,
            rate: normalizedRate,
            };
        }),
        };

        console.log('Payload envoyé à l\'API:', JSON.stringify(payload, null, 2));

        const response = await api.post(`/timesheets/${timesheetId}/generate-weekly-invoice`, payload, {
        responseType: generateOnlyPdf ? 'blob' : 'json',
        });

        console.log('Réponse de l\'API:', response);

        if (generateOnlyPdf) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `invoice_${timesheetId}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        } else {
        if (response.data && response.data.data) {
            timesheet.status = 'invoiced';
            timesheet.invoiced = true; // Mettre à jour localement
            timesheet.entries.forEach(entry => {
            if (entry.is_billable) {
                entry.status = 'invoiced';
            }
            });
            recalculateTimesheet(timesheet);
            return response.data.data; // Retourner l'invoice créée
        }
        }
        return null;
    } catch (err: any) {
        console.error('Erreur détaillée:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        payload: err.config?.data,
        });
        error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture';
        return null;
    } finally {
        loading.value = false;
    }
    }; */



    const generateInvoiceFromTimesheet = async (timesheetId: number, clientId?: number): Promise<QuickInvoice | null> => {
            loading.value = true
            error.value = null
            try {
            const response = await api.post(`/timesheets/${timesheetId}/generate-invoice`, { client_id: clientId })
            const invoice = response.data.data as QuickInvoice
            if (invoice && 'id' in invoice) {
                const timesheet = timesheets.value.find(t => t.id === timesheetId)
                if (timesheet) {
                timesheet.status = 'invoiced'
                timesheet.entries.forEach(entry => {
                    if (!clientId || entry.client_id === clientId) {
                    entry.is_billable = true
                    entry.status = 'invoiced'
                    }
                })
                recalculateTimesheet(timesheet)
                }
                return invoice
            }
            return null
            } catch (err: any) {
            console.log('Error generating invoice', { error: err.response?.data })
            error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture'
            return null
            } finally {
            loading.value = false
            }
    }

    const fetchSummary = async (timesheetId: number) => {
        try {
        loading.value = true
        error.value = null
        const response = await api.get(`/timesheets/${timesheetId}/summary`)
        return response.data.data
        } catch (err: any) {
        console.log('Error fetching summary', { error: err.response?.data })
        error.value = err.response?.data?.message || 'Erreur lors de la récupération du résumé'
        return null
        } finally {
        loading.value = false
        }
    }

    const getWeekDates = (weekStart: string) => {
        const start = new Date(weekStart)
        const dates = []
        for (let i = 0; i < 7; i++) {
        const date = new Date(start)
        date.setDate(start.getDate() + i)
        dates.push(date.toISOString().split('T')[0])
        }
        return dates
    }

    const setCurrentWeek = (date: Date) => {
        currentWeek.value = date
    }

    const previousWeek = () => {
        currentWeek.value = subWeeks(currentWeek.value, 1)
    }

    const nextWeek = () => {
        currentWeek.value = addWeeks(currentWeek.value, 1)
    }

    const goToCurrentWeek = () => {
        currentWeek.value = new Date()
    }

  const recalculateTimesheet = (timesheet: Timesheet) => {
    if (!timesheet.entries) return
    timesheet.total_hours = timesheet.entries.reduce((sum, e) => sum + (e.hours || 0), 0)
    timesheet.total_billable_hours = timesheet.entries.filter(e => e.is_billable).reduce((sum, e) => sum + (e.hours || 0), 0)
    timesheet.total_amount = timesheet.entries.reduce((sum, e) => sum + (e.total || 0), 0)
    timesheet.is_billable = timesheet.entries.every(e => e.is_billable)
  }

  const setPerPage = (value: number) => {
    perPage.value = value
    fetchTimesheets()
  }

  const setPage = (page: number) => {
    currentPage.value = page
    fetchTimesheets()
  }

 /* generateInvoiceFromTimesheet */

  return {
    timesheets,
    weeklyTimesheets,
    currentWeek,
    loading,
    saving,
    error,
    currentPage,
    perPage,
    fetchSummary,
    getWeekDates,
    generateInvoiceFromTimesheet,
    totalHoursThisWeek,
    totalBillableHoursThisWeek,
    totalAmountThisWeek,
    selectedTimesheet,
    currentWeekStart,
    currentWeekEnd,
    weekDays,
    currentWeekEntries,
    weeklyTotal,
    weeklyTotalByClient,
    fetchTimesheets,
    fetchTimesheet,
    fetchWeeklyTimesheets,
    saveEntry,
    saveBatchEntries,
    copyWeek,
    deleteEntry,
    deleteTimesheet,
    setCurrentWeek,
    previousWeek,
    nextWeek,
    goToCurrentWeek,
    recalculateTimesheet,
    setPerPage,
    setPage,
    generateTimesheetInvoice,
  }
})