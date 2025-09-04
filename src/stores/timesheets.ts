
// import { defineStore } from 'pinia';
// import { ref, computed } from 'vue';
// import { api } from '../services/api';
// import { startOfWeek, endOfWeek, addDays, format, subWeeks, addWeeks } from 'date-fns';
// import { fr } from 'date-fns/locale';

// // Interfaces
// export interface TimesheetEntry {
//   id?: number;
//   timesheet_id?: number;
//   client_id: number;
//   user_id?: number | null;
//   date: string;
//   project_name?: string;
//   description?: string;
//   hours: number;
//   hourly_rate: number;
//   total: number;
//   is_billable: boolean;
//   status: string;
//   start_time?: string;
//   end_time?: string;
// }

// export interface Timesheet {
//   id: number;
//   user_id: number;
//   user: User;
//   client_id: number;
//   client: Client;
//   date: string;
//   hours: number;
//   start_time?: string;
//   end_time?: string;
//   description?: string;
//   global_comment?: string;
//   status: 'draft' | 'pending' | 'submitted' | 'approved' | 'rejected' | 'invoiced';
//   is_billable: boolean;
//   invoiced: boolean;
//   created_at: string;
//   updated_at: string | null;
//   total_hours: number;
//   total_billable_hours: number;
//   total_amount: number;
//   entries: TimesheetEntry[];
// }

// export interface QuickInvoice {
//   id?: number;
//   client_id: number;
//   amount: number;
//   description: string;
//   due_date: string;
// }

// export interface TimesheetInput {
//   client_id: number;
//   date: string;
//   hours: number;
//   description?: string;
//   global_comment?: string;
//   status: string;
//   start_time?: string;
//   end_time?: string;
//   is_billable: boolean;
//   entries: TimesheetEntry[];
// }

// export interface User {
//   id: number;
//   first_name: string;
//   last_name: string;
//   email: string;
//   accountant_email?: string;
//   is_active: boolean;
//   created_at: string;
//   updated_at: string;
//   roles: string[];
//   permissions: string[];
// }

// export interface Client {
//   id: number;
//   name: string;
//   email: string;
//   phone: string;
//   address: string;
//   user_id: number;
//   hourly_rate: string;
//   currency: string;
//   contract_start_date: string;
//   contract_end_date: string | null;
//   city: string;
//   postal_code: string;
//   country: string;
//   type: string | null;
//   status: string;
//   weekly_working_hours: number;
//   created_at: string;
//   updated_at: string;
//   hourly_rate_formatted: string;
// }

// export const useTimesheetStore = defineStore('timesheets', () => {
//   // State
//   const timesheets = ref<Timesheet[]>([]);
//   const currentWeek = ref(new Date());
//   const loading = ref(false);
//   const saving = ref(false);
//   const error = ref<string | null>(null);
//   const selectedTimesheet = ref<Timesheet | null>(null);
//   const selectedEntry = ref<TimesheetEntry | null>(null);
//   const currentPage = ref(1);
//   const perPage = ref(10);

//   // Computed properties
//   const currentWeekStart = computed(() => startOfWeek(currentWeek.value, { weekStartsOn: 1 }));
//   const currentWeekEnd = computed(() => endOfWeek(currentWeek.value, { weekStartsOn: 1 }));

//   const weekDays = computed(() => {
//     const days = [];
//     let current = currentWeekStart.value;
//     for (let i = 0; i < 7; i++) {
//       const dayDate = addDays(current, i);
//       days.push({
//         date: format(dayDate, 'yyyy-MM-dd'),
//         label: format(dayDate, 'EEEE dd', { locale: fr }),
//         dayName: format(dayDate, 'EEEE', { locale: fr }),
//         shortName: format(dayDate, 'EEE', { locale: fr }),
//         dayNumber: format(dayDate, 'dd'),
//         isWeekend: dayDate.getDay() === 0 || dayDate.getDay() === 6,
//       });
//     }
//     return days;
//   });

//   const totalHoursThisWeek = computed(() =>
//     timesheets.value.reduce((sum, t) => sum + (t.total_hours || 0), 0)
//   );

//   const totalBillableHoursThisWeek = computed(() =>
//     timesheets.value.reduce((sum, t) => sum + (t.is_billable ? t.total_hours : 0), 0)
//   );

//   const totalAmountThisWeek = computed(() =>
//     timesheets.value.reduce((sum, t) => sum + (t.total_amount || 0), 0)
//   );

//   const currentWeekEntries = computed(() => {
//     const entries: { [key: string]: Timesheet[] } = {};
//     weekDays.value.forEach(day => {
//       entries[day.date] = timesheets.value.filter(t => t.date === day.date);
//     });
//     return entries;
//   });

//   const weeklyTotal = computed(() =>
//     Object.values(currentWeekEntries.value).reduce(
//       (sum, timesheets) => sum + timesheets.reduce((acc, t) => acc + (t.total_hours || 0), 0),
//       0
//     )
//   );

//   const weeklyTotalByClient = computed(() => {
//     const totals: { [key: number]: { hours: number; amount: number; client_name: string } } = {};
//     timesheets.value.forEach(timesheet => {
//       const clientId = timesheet.client_id;
//       if (!totals[clientId]) {
//         totals[clientId] = { hours: 0, amount: 0, client_name: timesheet.client.name };
//       }
//       totals[clientId].hours += timesheet.total_hours || 0;
//       totals[clientId].amount += timesheet.total_amount || 0;
//     });
//     return totals;
//   });

//   // Actions
//   const previousWeek = () => {
//     currentWeek.value = subWeeks(currentWeek.value, 1);
//   };

//   const nextWeek = () => {
//     currentWeek.value = addWeeks(currentWeek.value, 1);
//   };

//   const goToCurrentWeek = () => {
//     currentWeek.value = new Date();
//   };

//   const setCurrentWeek = (date: Date) => {
//     currentWeek.value = date;
//   };

//   const fetchTimesheets = async (
//     filters: {
//       date_from?: string;
//       date_to?: string;
//       status?: string;
//       page?: number;
//       limit?: number;
//       client_id?: number;
//       is_billable?: boolean;
//       description?: string;
//       global_comment?: string;
//       start_time?: string;
//       end_time?: string;
//       sort_by?: string;
//       sort_order?: string;
//       per_page?: number;
//     } = {}
//   ) => {
//     loading.value = true;
//     error.value = null;
//     try {
//       const params = new URLSearchParams({
//         date_from: filters.date_from || format(currentWeekStart.value, 'yyyy-MM-dd'),
//         date_to: filters.date_to || format(currentWeekEnd.value, 'yyyy-MM-dd'),
//         page: (filters.page || currentPage.value).toString(),
//         per_page: (filters.per_page || perPage.value).toString(),
//         ...(filters.client_id && { client_id: filters.client_id.toString() }),
//         ...(filters.status && { status: filters.status }),
//         ...(filters.sort_by && { sort_by: filters.sort_by }),
//         ...(filters.sort_order && { sort_order: filters.sort_order }),
//       });

//       const response = await api.get(`/timesheets?${params.toString()}`);
//       timesheets.value = (response.data.data || []).map((t: Timesheet) => ({
//         ...t,
//         total_hours: Number(t.total_hours) || 0,
//         total_billable_hours: Number(t.total_billable_hours) || 0,
//         total_amount: Number(t.total_amount) || 0,
//       }));

//       if (response.data.meta) {
//         currentPage.value = response.data.meta.current_page || currentPage.value;
//         perPage.value = response.data.meta.per_page || perPage.value;
//       }
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors du chargement des feuilles de temps';
//       timesheets.value = [];
//       console.error('fetchTimesheets error:', err);
//     } finally {
//       loading.value = false;
//     }
//   };

//   const fetchTimesheet = async (id: number): Promise<Timesheet | null> => {
//     loading.value = true;
//     error.value = null;
//     try {
//       const response = await api.get(`/timesheets/${id}`);
//       const data = response.data;
//       if (data && 'id' in data) {
//         selectedTimesheet.value = {
//           ...data,
//           total_hours: Number(data.total_hours) || 0,
//           total_billable_hours: Number(data.total_billable_hours) || 0,
//           total_amount: Number(data.total_amount) || 0,
//         };
//         return selectedTimesheet.value;
//       }
//       throw new Error('Invalid timesheet data');
//     } catch (err: any) {
//       error.value = err.response?.data?.message || `Erreur lors de la récupération de la feuille de temps #${id}`;
//       selectedTimesheet.value = null;
//       console.error('fetchTimesheet error:', err);
//       return null;
//     } finally {
//       loading.value = false;
//     }
//   };

//   const updateEntry = async (entry: TimesheetEntry) => {
//     loading.value = true;
//     try {
//       const response = await api.patch(`/timesheets/${entry.timesheet_id}/entries/${entry.id || ''}`, entry);
//       const updatedTimesheet = response.data;
//       const index = timesheets.value.findIndex((t) => t.id === entry.timesheet_id);
//       if (index !== -1) {
//         timesheets.value[index] = updatedTimesheet;
       


//       }
//       return true;
//     } catch (error) {
//       console.error('Erreur lors de la mise à jour de l\'entrée:', error);
//       return false;
//     } finally {
//       loading.value = false;
//     }
//   }

//   const saveEntry = async (entry: TimesheetEntry) => {
//     saving.value = true;
//     error.value = null;
//     try {
//       const method = entry.id ? 'put' : 'post';
//       const url = entry.id
//         ? `/timesheets/${entry.timesheet_id}/entries/${entry.id}`
//         : `/timesheets/${entry.timesheet_id}/entries`;
//       const payload = {
//         client_id: entry.client_id,
//         date: entry.date,
//         project_name: entry.project_name,
//         description: entry.description,
//         hours: Number(entry.hours),
//         hourly_rate: Number(entry.hourly_rate),
//         total: Number(entry.total),
//         is_billable: entry.is_billable,
//         status: entry.status,
//         start_time: entry.start_time,
//         end_time: entry.end_time,
//       };
//       const response = await api[method](url, payload);
//       await fetchTimesheets({
//         date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
//         date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
//       });
//       return response.data;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement de l\'entrée';
//       console.error('saveEntry error:', err);
//       return null;
//     } finally {
//       saving.value = false;
//     }
//   };

//   const saveBatchEntries = async (timesheets: TimesheetInput[]) => {
//     saving.value = true;
//     error.value = null;
//     try {
//       const payload = timesheets.map(t => ({
//         ...t,
//         hours: Number(t.hours),
//         entries: t.entries.map(e => ({
//           ...e,
//           hours: Number(e.hours),
//           hourly_rate: Number(e.hourly_rate),
//           total: Number(e.total),
//         })),
//       }));
//       const response = await api.post('/timesheets/batch', payload);
//       await fetchTimesheets({
//         date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
//         date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
//       });
//       return response.data;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement des timesheets en masse';
//       console.error('saveBatchEntries error:', err);
//       return null;
//     } finally {
//       saving.value = false;
//     }
//   };

//   const copyWeek = async (sourceWeek: Date) => {
//     saving.value = true;
//     error.value = null;
//     try {
//       const payload = {
//         source_week: format(sourceWeek, 'yyyy-MM-dd'),
//         target_week: format(currentWeekStart.value, 'yyyy-MM-dd'),
//       };
//       const response = await api.post('/timesheets/copy', payload);
//       await fetchTimesheets({
//         date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
//         date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
//       });
//       return response.data;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de la copie de la semaine';
//       console.error('copyWeek error:', err);
//       return null;
//     } finally {
//       saving.value = false;
//     }
//   };

//   const deleteEntry = async (entryId: number) => {
//     try {
//       const entry = timesheets.value.flatMap(t => t.entries || []).find(e => e.id === entryId);
//       if (!entry || !entry.timesheet_id) {
//         error.value = 'Entrée non trouvée';
//         return false;
//       }
//       await api.delete(`/timesheets/${entry.timesheet_id}/entries/${entryId}`);
//       await fetchTimesheets({
//         date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
//         date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
//       });
//       return true;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'entrée';
//       console.error('deleteEntry error:', err);
//       return false;
//     }
//   };

//   const deleteTimesheet = async (timesheetId: number) => {
//     try {
//       await api.delete(`/timesheets/${timesheetId}`);
//       await fetchTimesheets({
//         date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
//         date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
//       });
//       return true;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de la suppression de la feuille de temps';
//       console.error('deleteTimesheet error:', err);
//       return false;
//     }
//   };

//   const generateTimesheetInvoice = async (timesheetId: number, generateOnlyPdf: boolean = false) => {
//     loading.value = true;
//     error.value = null;
//     try {
//       const timesheet = timesheets.value.find(t => t.id === timesheetId);
//       if (!timesheet) {
//         error.value = 'Feuille de temps non trouvée';
//         return null;
//       }
//       if (timesheet.invoiced) {
//         error.value = 'Une facture a déjà été générée pour cette feuille de temps';
//         return null;
//       }

//       const payload = {
//         invoice_number: `INV-${format(new Date(), 'yyyy-MM')}-${timesheetId}`,
//         invoice_date: format(new Date(), 'yyyy-MM-dd'),
//         client_id: timesheet.client_id.toString(),
//         attention: 'Accounts Payable',
//         period_start: format(startOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
//         period_end: format(endOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
//         entries: timesheet.entries.map(entry => ({
//           date_from: entry.date,
//           date_to: entry.date,
//           hours: Number(entry.hours),
//           rate: Number(entry.hourly_rate || timesheet.client.hourly_rate || 5.0),
//         })),
//       };

//       const response = await api.post(`/timesheets/${timesheetId}/generate-weekly-invoice`, payload, {
//         responseType: generateOnlyPdf ? 'blob' : 'json',
//       });

//       if (generateOnlyPdf) {
//         const url = window.URL.createObjectURL(new Blob([response.data]));
//         const link = document.createElement('a');
//         link.href = url;
//         link.setAttribute('download', `invoice_${timesheetId}.pdf`);
//         document.body.appendChild(link);
//         link.click();
//         link.remove();
//         return null;
//       }

//       const invoice = response.data.data?.invoice;
//       if (invoice) {
//         timesheet.status = 'invoiced';
//         timesheet.invoiced = true;
//         timesheet.entries.forEach(entry => {
//           if (entry.is_billable) entry.status = 'invoiced';
//         });
//         recalculateTimesheet(timesheet);
//         return invoice;
//       }
//       return null;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture';
//       console.error('generateTimesheetInvoice error:', err);
//       return null;
//     } finally {
//       loading.value = false;
//     }
//   };

//   const generateInvoiceFromTimesheet = async (timesheetId: number, clientId?: number): Promise<QuickInvoice | null> => {
//     loading.value = true;
//     error.value = null;
//     try {
//       const response = await api.post(`/timesheets/${timesheetId}/generate-invoice`, { client_id: clientId });
//       const invoice = response.data.data as QuickInvoice;
//       if (invoice && 'id' in invoice) {
//         const timesheet = timesheets.value.find(t => t.id === timesheetId);
//         if (timesheet) {
//           timesheet.status = 'invoiced';
//           timesheet.invoiced = true;
//           timesheet.entries.forEach(entry => {
//             if (!clientId || entry.client_id === clientId) {
//               entry.is_billable = true;
//               entry.status = 'invoiced';
//             }
//           });
//           recalculateTimesheet(timesheet);
//         }
//         return invoice;
//       }
//       return null;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture';
//       console.error('generateInvoiceFromTimesheet error:', err);
//       return null;
//     } finally {
//       loading.value = false;
//     }
//   };

//   const fetchSummary = async (timesheetId: number) => {
//     loading.value = true;
//     error.value = null;
//     try {
//       const response = await api.get(`/timesheets/${timesheetId}/summary`);
//       return response.data.data;
//     } catch (err: any) {
//       error.value = err.response?.data?.message || 'Erreur lors de la récupération du résumé';
//       console.error('fetchSummary error:', err);
//       return null;
//     } finally {
//       loading.value = false;
//     }
//   };

//   const recalculateTimesheet = (timesheet: Timesheet) => {
//     if (!timesheet.entries) return;
//     timesheet.total_hours = timesheet.entries.reduce((sum, e) => sum + (Number(e.hours) || 0), 0);
//     timesheet.total_billable_hours = timesheet.entries
//       .filter(e => e.is_billable)
//       .reduce((sum, e) => sum + (Number(e.hours) || 0), 0);
//     timesheet.total_amount = timesheet.entries.reduce((sum, e) => sum + (Number(e.total) || 0), 0);
//     timesheet.is_billable = timesheet.entries.every(e => e.is_billable);
//   };

//   const setPerPage = (value: number) => {
//     perPage.value = value;
//     fetchTimesheets();
//   };

//   const setPage = (page: number) => {
//     currentPage.value = page;
//     fetchTimesheets();
//   };

//   const setSelectedEntry = (entry: TimesheetEntry | null) => {
//     selectedEntry.value = entry;
//   };

//   return {
//     timesheets,
//     currentWeek,
//     loading,
//     saving,
//     error,
//     selectedTimesheet,
//     selectedEntry,
//     currentPage,
//     perPage,
//     currentWeekStart,
//     currentWeekEnd,
//     weekDays,
//     totalHoursThisWeek,
//     totalBillableHoursThisWeek,
//     totalAmountThisWeek,
//     currentWeekEntries,
//     weeklyTotal,
//     weeklyTotalByClient,
//     previousWeek,
//     nextWeek,
//     goToCurrentWeek,
//     setCurrentWeek,
//     fetchTimesheets,
//     fetchTimesheet,
//     saveEntry,
//     saveBatchEntries,
//     copyWeek,
//     deleteEntry,
//     deleteTimesheet,
//     generateTimesheetInvoice,
//     generateInvoiceFromTimesheet,
//     fetchSummary,
//     recalculateTimesheet,
//     setPerPage,
//     setPage,
//     setSelectedEntry,
//   };
// });

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '../services/api';
import { startOfWeek, endOfWeek, addDays, format, subWeeks, addWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';

// Interfaces
export interface TimesheetEntry {
  id?: number;
  timesheet_id?: number;
  client_id: number;
  user_id?: number | null;
  date: string;
  project_name?: string;
  description?: string;
  hours: number;
  hourly_rate: number;
  total: number;
  is_billable: boolean;
  status: string;
  start_time?: string;
  end_time?: string;
}

export interface Timesheet {
  id: number;
  user_id: number;
  user: User;
  client_id: number;
  client: Client;
  date: string;
  hours: number;
  start_time?: string;
  end_time?: string;
  description?: string;
  global_comment?: string;
  status: 'draft' | 'pending' | 'submitted' | 'approved' | 'rejected' | 'invoiced';
  is_billable: boolean;
  invoiced: boolean;
  created_at: string;
  updated_at: string | null;
  total_hours: number;
  total_billable_hours: number;
  total_amount: number;
  entries: TimesheetEntry[];
}

export interface QuickInvoice {
  id?: number;
  client_id: number;
  amount: number;
  description: string;
  due_date: string;
}

export interface TimesheetInput {
  client_id: number;
  date: string;
  hours: number;
  description?: string;
  global_comment?: string;
  status: string;
  start_time?: string;
  end_time?: string;
  is_billable: boolean;
  entries: TimesheetEntry[];
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  accountant_email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  roles: string[];
  permissions: string[];
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  user_id: number;
  hourly_rate: string;
  currency: string;
  contract_start_date: string;
  contract_end_date: string | null;
  city: string;
  postal_code: string;
  country: string;
  type: string | null;
  status: string;
  weekly_working_hours: number;
  created_at: string;
  updated_at: string;
  hourly_rate_formatted: string;
}

export const useTimesheetStore = defineStore('timesheets', () => {
  // State
  const timesheets = ref<Timesheet[]>([]);
  const currentWeek = ref(new Date());
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);
  const selectedTimesheet = ref<Timesheet | null>(null);
  const selectedEntry = ref<TimesheetEntry | null>(null);
  const currentPage = ref(1);
  const perPage = ref(10);

  // Computed properties
  const currentWeekStart = computed(() => startOfWeek(currentWeek.value, { weekStartsOn: 1 }));
  const currentWeekEnd = computed(() => endOfWeek(currentWeek.value, { weekStartsOn: 1 }));

  const weekDays = computed(() => {
    const days = [];
    let current = currentWeekStart.value;
    for (let i = 0; i < 7; i++) {
      const dayDate = addDays(current, i);
      days.push({
        date: format(dayDate, 'yyyy-MM-dd'),
        label: format(dayDate, 'EEEE dd', { locale: fr }),
        dayName: format(dayDate, 'EEEE', { locale: fr }),
        shortName: format(dayDate, 'EEE', { locale: fr }),
        dayNumber: format(dayDate, 'dd'),
        isWeekend: dayDate.getDay() === 0 || dayDate.getDay() === 6,
      });
    }
    return days;
  });

  const totalHoursThisWeek = computed(() =>
    timesheets.value.reduce((sum, t) => sum + (t.total_hours || 0), 0)
  );

  const totalBillableHoursThisWeek = computed(() =>
    timesheets.value.reduce((sum, t) => sum + (t.is_billable ? t.total_hours : 0), 0)
  );

  const totalAmountThisWeek = computed(() =>
    timesheets.value.reduce((sum, t) => sum + (t.total_amount || 0), 0)
  );

  const currentWeekEntries = computed(() => {
    const entries: { [key: string]: Timesheet[] } = {};
    weekDays.value.forEach(day => {
      entries[day.date] = timesheets.value.filter(t => t.date === day.date);
    });
    return entries;
  });

  const weeklyTotal = computed(() =>
    Object.values(currentWeekEntries.value).reduce(
      (sum, timesheets) => sum + timesheets.reduce((acc, t) => acc + (t.total_hours || 0), 0),
      0
    )
  );

  const weeklyTotalByClient = computed(() => {
    const totals: { [key: number]: { hours: number; amount: number; client_name: string } } = {};
    timesheets.value.forEach(timesheet => {
      const clientId = timesheet.client_id;
      if (!totals[clientId]) {
        totals[clientId] = { hours: 0, amount: 0, client_name: timesheet.client.name };
      }
      totals[clientId].hours += timesheet.total_hours || 0;
      totals[clientId].amount += timesheet.total_amount || 0;
    });
    return totals;
  });

  // Actions
  const previousWeek = () => {
    currentWeek.value = subWeeks(currentWeek.value, 1);
  };

  const nextWeek = () => {
    currentWeek.value = addWeeks(currentWeek.value, 1);
  };

  const goToCurrentWeek = () => {
    currentWeek.value = new Date();
  };

  const setCurrentWeek = (date: Date) => {
    currentWeek.value = date;
  };

  const fetchTimesheets = async (
    filters: {
      date_from?: string;
      date_to?: string;
      status?: string;
      page?: number;
      limit?: number;
      client_id?: number;
      is_billable?: boolean;
      description?: string;
      global_comment?: string;
      start_time?: string;
      end_time?: string;
      sort_by?: string;
      sort_order?: string;
      per_page?: number;
    } = {}
  ) => {
    loading.value = true;
    error.value = null;
    try {
      const params = new URLSearchParams({
        date_from: filters.date_from || format(currentWeekStart.value, 'yyyy-MM-dd'),
        date_to: filters.date_to || format(currentWeekEnd.value, 'yyyy-MM-dd'),
        page: (filters.page || currentPage.value).toString(),
        per_page: (filters.per_page || perPage.value).toString(),
        ...(filters.client_id && { client_id: filters.client_id.toString() }),
        ...(filters.status && { status: filters.status }),
        ...(filters.sort_by && { sort_by: filters.sort_by }),
        ...(filters.sort_order && { sort_order: filters.sort_order }),
      });

      const response = await api.get(`/timesheets?${params.toString()}`);
      timesheets.value = (response.data.data || []).map((t: Timesheet) => ({
        ...t,
        total_hours: Number(t.total_hours) || 0,
        total_billable_hours: Number(t.total_billable_hours) || 0,
        total_amount: Number(t.total_amount) || 0,
      }));

      if (response.data.meta) {
        currentPage.value = response.data.meta.current_page || currentPage.value;
        perPage.value = response.data.meta.per_page || perPage.value;
      }
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors du chargement des feuilles de temps';
      timesheets.value = [];
      console.error('fetchTimesheets error:', err);
    } finally {
      loading.value = false;
    }
  };

  const fetchTimesheet = async (id: number): Promise<Timesheet | null> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/timesheets/${id}`);
      const data = response.data;
      if (data && 'id' in data) {
        selectedTimesheet.value = {
          ...data,
          total_hours: Number(data.total_hours) || 0,
          total_billable_hours: Number(data.total_billable_hours) || 0,
          total_amount: Number(data.total_amount) || 0,
        };
        return selectedTimesheet.value;
      }
      throw new Error('Invalid timesheet data');
    } catch (err: any) {
      error.value = err.response?.data?.message || `Erreur lors de la récupération de la feuille de temps #${id}`;
      selectedTimesheet.value = null;
      console.error('fetchTimesheet error:', err);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const updateTimesheetEntry = async (timesheetId: number, entry: TimesheetEntry) => {
    loading.value = true;
    error.value = null;
    try {
      // Validation des données
      if (!entry.client_id || entry.hours < 0 || entry.hours > 24) {
        throw new Error('Données d\'entrée invalides');
      }
      if (!entry.id && !entry.timesheet_id) {
        throw new Error('ID de la feuille de temps ou de l\'entrée manquant');
      }

      const method = entry.id ? 'patch' : 'post';
      const url = entry.id
        ? `/timesheets/${timesheetId}/entries/${entry.id}`
        : `/timesheets/${timesheetId}/entries`;
      const payload = {
        client_id: entry.client_id,
        date: entry.date,
        project_name: entry.project_name,
        description: entry.description,
        hours: Number(entry.hours),
        hourly_rate: Number(entry.hourly_rate),
        total: Number(entry.total),
        is_billable: entry.is_billable,
        status: entry.status,
        start_time: entry.start_time,
        end_time: entry.end_time,
      };

      const response = await api[method](url, payload);
      const updatedEntry = response.data;

      // Mise à jour locale de l'état
      const timesheetIndex = timesheets.value.findIndex(t => t.id === timesheetId);
      if (timesheetIndex === -1) {
        throw new Error('Feuille de temps non trouvée dans le store');
      }

      const timesheet = timesheets.value[timesheetIndex];
      if (!timesheet.entries) timesheet.entries = [];

      const entryIndex = timesheet.entries.findIndex(e => e.id === updatedEntry.id);
      if (entryIndex !== -1) {
        timesheet.entries[entryIndex] = { ...updatedEntry };
      } else {
        timesheet.entries.push(updatedEntry);
      }

      // Recalculer les totaux
      recalculateTimesheet(timesheet);

      return true;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la mise à jour de l\'entrée';
      console.error('updateTimesheetEntry error:', err);
      return false;
    } finally {
      loading.value = false;
    }
  };

  const saveEntry = async (entry: TimesheetEntry) => {
    saving.value = true;
    error.value = null;
    try {
      const method = entry.id ? 'put' : 'post';
      const url = entry.id
        ? `/timesheets/${entry.timesheet_id}/entries/${entry.id}`
        : `/timesheets/${entry.timesheet_id}/entries`;
      const payload = {
        client_id: entry.client_id,
        date: entry.date,
        project_name: entry.project_name,
        description: entry.description,
        hours: Number(entry.hours),
        hourly_rate: Number(entry.hourly_rate),
        total: Number(entry.total),
        is_billable: entry.is_billable,
        status: entry.status,
        start_time: entry.start_time,
        end_time: entry.end_time,
      };
      const response = await api[method](url, payload);
      await fetchTimesheets({
        date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
        date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
      });
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement de l\'entrée';
      console.error('saveEntry error:', err);
      return null;
    } finally {
      saving.value = false;
    }
  };

  const saveBatchEntries = async (timesheets: TimesheetInput[]) => {
    saving.value = true;
    error.value = null;
    try {
      const payload = timesheets.map(t => ({
        ...t,
        hours: Number(t.hours),
        entries: t.entries.map(e => ({
          ...e,
          hours: Number(e.hours),
          hourly_rate: Number(e.hourly_rate),
          total: Number(e.total),
        })),
      }));
      const response = await api.post('/timesheets/batch', payload);
      await fetchTimesheets({
        date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
        date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
      });
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de l\'enregistrement des timesheets en masse';
      console.error('saveBatchEntries error:', err);
      return null;
    } finally {
      saving.value = false;
    }
  };

  const copyWeek = async (sourceWeek: Date) => {
    saving.value = true;
    error.value = null;
    try {
      const payload = {
        source_week: format(sourceWeek, 'yyyy-MM-dd'),
        target_week: format(currentWeekStart.value, 'yyyy-MM-dd'),
      };
      const response = await api.post('/timesheets/copy', payload);
      await fetchTimesheets({
        date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
        date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
      });
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la copie de la semaine';
      console.error('copyWeek error:', err);
      return null;
    } finally {
      saving.value = false;
    }
  };

  const deleteEntry = async (entryId: number) => {
    try {
      const entry = timesheets.value.flatMap(t => t.entries || []).find(e => e.id === entryId);
      if (!entry || !entry.timesheet_id) {
        error.value = 'Entrée non trouvée';
        return false;
      }
      await api.delete(`/timesheets/${entry.timesheet_id}/entries/${entryId}`);
      await fetchTimesheets({
        date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
        date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
      });
      return true;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de l\'entrée';
      console.error('deleteEntry error:', err);
      return false;
    }
  };

  const deleteTimesheet = async (timesheetId: number) => {
    try {
      await api.delete(`/timesheets/${timesheetId}`);
      await fetchTimesheets({
        date_from: format(currentWeekStart.value, 'yyyy-MM-dd'),
        date_to: format(currentWeekEnd.value, 'yyyy-MM-dd'),
      });
      return true;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la suppression de la feuille de temps';
      console.error('deleteTimesheet error:', err);
      return false;
    }
  };

  const generateTimesheetInvoice = async (timesheetId: number, generateOnlyPdf: boolean = false) => {
    loading.value = true;
    error.value = null;
    try {
      const timesheet = timesheets.value.find(t => t.id === timesheetId);
      if (!timesheet) {
        error.value = 'Feuille de temps non trouvée';
        return null;
      }
      if (timesheet.invoiced) {
        error.value = 'Une facture a déjà été générée pour cette feuille de temps';
        return null;
      }

      const payload = {
        invoice_number: `INV-${format(new Date(), 'yyyy-MM')}-${timesheetId}`,
        invoice_date: format(new Date(), 'yyyy-MM-dd'),
        client_id: timesheet.client_id.toString(),
        attention: 'Accounts Payable',
        period_start: format(startOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        period_end: format(endOfWeek(new Date(timesheet.date), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        entries: timesheet.entries.map(entry => ({
          date_from: entry.date,
          date_to: entry.date,
          hours: Number(entry.hours),
          rate: Number(entry.hourly_rate || timesheet.client.hourly_rate || 5.0),
        })),
      };

      const response = await api.post(`/timesheets/${timesheetId}/generate-weekly-invoice`, payload, {
        responseType: generateOnlyPdf ? 'blob' : 'json',
      });

      if (generateOnlyPdf) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `invoice_${timesheetId}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        return null;
      }

      const invoice = response.data.data?.invoice;
      if (invoice) {
        timesheet.status = 'invoiced';
        timesheet.invoiced = true;
        timesheet.entries.forEach(entry => {
          if (entry.is_billable) entry.status = 'invoiced';
        });
        recalculateTimesheet(timesheet);
        return invoice;
      }
      return null;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture';
      console.error('generateTimesheetInvoice error:', err);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const generateInvoiceFromTimesheet = async (timesheetId: number, clientId?: number): Promise<QuickInvoice | null> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.post(`/timesheets/${timesheetId}/generate-invoice`, { client_id: clientId });
      const invoice = response.data.data as QuickInvoice;
      if (invoice && 'id' in invoice) {
        const timesheet = timesheets.value.find(t => t.id === timesheetId);
        if (timesheet) {
          timesheet.status = 'invoiced';
          timesheet.invoiced = true;
          timesheet.entries.forEach(entry => {
            if (!clientId || entry.client_id === clientId) {
              entry.is_billable = true;
              entry.status = 'invoiced';
            }
          });
          recalculateTimesheet(timesheet);
        }
        return invoice;
      }
      return null;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la génération de la facture';
      console.error('generateInvoiceFromTimesheet error:', err);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const fetchSummary = async (timesheetId: number) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/timesheets/${timesheetId}/summary`);
      return response.data.data;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Erreur lors de la récupération du résumé';
      console.error('fetchSummary error:', err);
      return null;
    } finally {
      loading.value = false;
    }
  };

  const recalculateTimesheet = (timesheet: Timesheet) => {
    if (!timesheet.entries) return;
    timesheet.total_hours = timesheet.entries.reduce((sum, e) => sum + (Number(e.hours) || 0), 0);
    timesheet.total_billable_hours = timesheet.entries
      .filter(e => e.is_billable)
      .reduce((sum, e) => sum + (Number(e.hours) || 0), 0);
    timesheet.total_amount = timesheet.entries.reduce((sum, e) => sum + (Number(e.total) || 0), 0);
    timesheet.is_billable = timesheet.entries.every(e => e.is_billable);
  };

  const setPerPage = (value: number) => {
    perPage.value = value;
    fetchTimesheets();
  };

  const setPage = (page: number) => {
    currentPage.value = page;
    fetchTimesheets();
  };

  const setSelectedEntry = (entry: TimesheetEntry | null) => {
    selectedEntry.value = entry;
  };

  return {
    timesheets,
    currentWeek,
    loading,
    saving,
    error,
    selectedTimesheet,
    selectedEntry,
    currentPage,
    perPage,
    currentWeekStart,
    currentWeekEnd,
    weekDays,
    totalHoursThisWeek,
    totalBillableHoursThisWeek,
    totalAmountThisWeek,
    currentWeekEntries,
    weeklyTotal,
    weeklyTotalByClient,
    previousWeek,
    nextWeek,
    goToCurrentWeek,
    setCurrentWeek,
    fetchTimesheets,
    fetchTimesheet,
    updateTimesheetEntry,
    saveEntry,
    saveBatchEntries,
    copyWeek,
    deleteEntry,
    deleteTimesheet,
    generateTimesheetInvoice,
    generateInvoiceFromTimesheet,
    fetchSummary,
    recalculateTimesheet,
    setPerPage,
    setPage,
    setSelectedEntry,
  };
});
