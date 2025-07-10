import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start: Date
  end: Date
  allDay: boolean
  category: 'work' | 'personal' | 'business' | 'family' | 'holiday' | 'meeting' | 'deadline'
  color: string
  location?: string
  attendees?: string[]
  type?: 'event' | 'timesheet'
  recurring?: {
    type: 'daily' | 'weekly' | 'monthly' | 'yearly'
    interval: number
    endDate?: Date
  }
  reminders?: {
    type: 'email' | 'notification'
    minutes: number
  }[]
  timesheet?: {
    client_id?: number
    client?: string
    project_name?: string
    hourly_rate?: number
    hours?: number
    total?: number
    is_billable: boolean
  }
}

export interface CalendarView {
  type: 'month' | 'week' | 'day' | 'list'
  date: Date
}

export const useCalendarStore = defineStore('calendar', () => {
  const events = ref<CalendarEvent[]>([])
  const currentView = ref<CalendarView>({
    type: 'month',
    date: new Date()
  })
  const selectedEvent = ref<CalendarEvent | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Event categories with colors
  const eventCategories = {
    work: { name: 'Travail', color: '#2563eb', bgColor: '#dbeafe' },
    personal: { name: 'Personnel', color: '#dc2626', bgColor: '#fee2e2' },
    business: { name: 'Affaires', color: '#059669', bgColor: '#d1fae5' },
    family: { name: 'Famille', color: '#d97706', bgColor: '#fed7aa' },
    holiday: { name: 'Vacances', color: '#7c3aed', bgColor: '#ede9fe' },
    meeting: { name: 'Réunion', color: '#0891b2', bgColor: '#cffafe' },
    deadline: { name: 'Échéance', color: '#dc2626', bgColor: '#fee2e2' }
  }

  // Computed properties
  const currentMonth = computed(() => currentView.value.date.getMonth())
  const currentYear = computed(() => currentView.value.date.getFullYear())
  const monthEvents = computed(() => {
    const start = new Date(currentYear.value, currentMonth.value, 1)
    const end = new Date(currentYear.value, currentMonth.value + 1, 0)
    return events.value.filter(event => {
      const eventDate = new Date(event.start)
      return eventDate >= start && eventDate <= end
    })
  })
  const weekEvents = computed(() => {
    const startOfWeek = getStartOfWeek(currentView.value.date)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    return events.value.filter(event => {
      const eventDate = new Date(event.start)
      return eventDate >= startOfWeek && eventDate <= endOfWeek
    })
  })
  const dayEvents = computed(() => {
    const targetDate = currentView.value.date
    return events.value.filter(event => {
      const eventDate = new Date(event.start)
      return eventDate.toDateString() === targetDate.toDateString()
    })
  })
  const upcomingEvents = computed(() => {
    const now = new Date()
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    return events.value
      .filter(event => new Date(event.start) >= now && new Date(event.start) <= nextWeek)
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
      .slice(0, 5)
  })

  // Helper functions
  const getStartOfWeek = (date: Date) => {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day
    return new Date(d.setDate(diff))
  }

  // Utilisé dans getCalendarDays pour déterminer la fin du mois
  //const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()

  const getCalendarDays = () => {
    const year = currentYear.value
    const month = currentMonth.value
    const firstDay = new Date(year, month, 1)
    const startDate = getStartOfWeek(firstDay)
    /* const totalDays = getDaysInMonth(year, month) */ // Utilisation de getDaysInMonth

    const days = []
    const current = new Date(startDate)

    for (let i = 0; i < 42; i++) { // 6 semaines
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: current.toDateString() === new Date().toDateString(),
        hasEvents: events.value.some(event =>
          new Date(event.start).toDateString() === current.toDateString()
        ),
        events: events.value.filter(event =>
          new Date(event.start).toDateString() === current.toDateString()
        )
      })
      current.setDate(current.getDate() + 1)
    }

    return days
  }

  // Méthodes
  const fetchEvents = async (start?: Date, end?: Date) => {
    try {
      loading.value = true
      error.value = null

      // Filtrer les événements mockés avec start et end si fournis
      const mockEvents: CalendarEvent[] = [
        {
          id: '1',
          title: 'Réunion client ABC',
          description: 'Présentation du projet',
          start: new Date(2025, 0, 15, 10, 0),
          end: new Date(2025, 0, 15, 11, 30),
          allDay: false,
          category: 'meeting',
          color: eventCategories.meeting.color,
          location: 'Bureau'
        },
        {
          id: '2',
          title: 'Développement Feature X',
          start: new Date(2025, 0, 16, 9, 0),
          end: new Date(2025, 0, 16, 17, 0),
          allDay: false,
          category: 'work',
          color: eventCategories.work.color,
          type: 'timesheet',
          timesheet: {
            client_id: 2,
            client: 'TechCorp',
            project_name: 'Feature X',
            hourly_rate: 85,
            hours: 8,
            total: 680,
            is_billable: true
          }
        },
        {
          id: '3',
          title: 'Vacances',
          start: new Date(2025, 0, 20),
          end: new Date(2025, 0, 25),
          allDay: true,
          category: 'holiday',
          color: eventCategories.holiday.color
        },
        {
          id: '4',
          title: 'Formation Vue.js',
          description: 'Formation avancée Vue.js',
          start: new Date(2025, 0, 18, 14, 0),
          end: new Date(2025, 0, 18, 17, 0),
          allDay: false,
          category: 'work',
          color: eventCategories.work.color,
          type: 'timesheet',
          timesheet: {
            client_id: 1,
            client: 'Formation Inc',
            project_name: 'Formation Vue.js',
            hourly_rate: 75,
            hours: 3,
            total: 225,
            is_billable: false
          }
        },
        {
          id: '5',
          title: 'Consultation stratégique',
          description: 'Conseil en stratégie digitale',
          start: new Date(2025, 0, 22, 10, 0),
          end: new Date(2025, 0, 22, 12, 0),
          allDay: false,
          category: 'business',
          color: eventCategories.business.color,
          type: 'timesheet',
          timesheet: {
            client_id: 3,
            client: 'StartupXYZ',
            project_name: 'Stratégie digitale',
            hourly_rate: 120,
            hours: 2,
            total: 240,
            is_billable: true
          }
        }
      ]

      events.value = start && end
        ? mockEvents.filter(event => {
            const eventStart = new Date(event.start)
            return (!start || eventStart >= start) && (!end || eventStart <= end)
          })
        : mockEvents
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const createEvent = async (eventData: Omit<CalendarEvent, 'id'>) => {
    try {
      loading.value = true
      error.value = null

      const newEvent: CalendarEvent = {
        ...eventData,
        id: Date.now().toString()
      }

      events.value.push(newEvent)
      return newEvent
    } catch (err: any) {
      error.value = err.message
      return null
    } finally {
      loading.value = false
    }
  }

  const updateEvent = async (id: string, eventData: Partial<CalendarEvent>) => {
    try {
      loading.value = true
      error.value = null

      const index = events.value.findIndex(e => e.id === id)
      if (index !== -1) {
        events.value[index] = { ...events.value[index], ...eventData }
        return events.value[index]
      }
      return null
    } catch (err: any) {
      error.value = err.message
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteEvent = async (id: string) => {
    try {
      loading.value = true
      error.value = null

      events.value = events.value.filter(e => e.id !== id)
      return true
    } catch (err: any) {
      error.value = err.message
      return false
    } finally {
      loading.value = false
    }
  }

  const setView = (view: CalendarView) => {
    currentView.value = view
  }

  const navigateToDate = (date: Date) => {
    currentView.value.date = new Date(date)
  }

  const navigatePrevious = () => {
    const current = new Date(currentView.value.date)

    switch (currentView.value.type) {
      case 'month':
        current.setMonth(current.getMonth() - 1)
        break
      case 'week':
        current.setDate(current.getDate() - 7)
        break
      case 'day':
        current.setDate(current.getDate() - 1)
        break
    }

    currentView.value.date = current
  }

  const navigateNext = () => {
    const current = new Date(currentView.value.date)

    switch (currentView.value.type) {
      case 'month':
        current.setMonth(current.getMonth() + 1)
        break
      case 'week':
        current.setDate(current.getDate() + 7)
        break
      case 'day':
        current.setDate(current.getDate() + 1)
        break
    }

    currentView.value.date = current
  }

  const navigateToday = () => {
    currentView.value.date = new Date()
  }

 /*  const generateTimesheetFromEvents = (startDate: Date, endDate: Date) => {
    const workEvents = events.value.filter(event =>
      event.timesheet &&
      new Date(event.start) >= startDate &&
      new Date(event.end) <= endDate
    )

    return workEvents.map(event => ({
      date: event.start.toISOString().split('T')[0],
      client_id: event.timesheet!.client_id,
      project_name: event.timesheet!.project_name,
      description: event.title,
      hours: event.timesheet!.hours || 0,
      hourly_rate: event.timesheet!.hourly_rate || 0,
      is_billable: event.timesheet!.is_billable,
      total: event.timesheet!.total || 0
    }))
  } */

  // Dans calendars.ts, ajustez generateTimesheetFromEvents
const generateTimesheetFromEvents = (startDate: Date, endDate: Date) => {
  const workEvents = events.value.filter(event =>
    event.timesheet &&
    new Date(event.start) >= startDate &&
    new Date(event.end) <= endDate
  )

  return workEvents.map(event => {
    const timesheet = event.timesheet!
    return {
      date: event.start.toISOString().split('T')[0],
      client_id: timesheet.client_id || 0, // Valeur par défaut si undefined
      project_name: timesheet.project_name || '', // Valeur par défaut si undefined
      description: event.title,
      hours: timesheet.hours || 0,
      hourly_rate: timesheet.hourly_rate || 0,
      is_billable: timesheet.is_billable,
      total: timesheet.total || 0,
    }
  }).filter(entry => entry.client_id > 0) // Filtrer les entrées invalides
}

  return {
    events,
    currentView,
    selectedEvent,
    loading,
    error,
    eventCategories,
    currentMonth,
    currentYear,
    monthEvents,
    weekEvents,
    dayEvents,
    upcomingEvents,
    getCalendarDays,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    setView,
    navigateToDate,
    navigatePrevious,
    navigateNext,
    navigateToday,
    generateTimesheetFromEvents
  }
})