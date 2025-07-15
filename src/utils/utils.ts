export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)

export const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })

export const getWeekNumber = (date: Date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

export const getWeekInputValue = (weekStart: string) => {
  const date = new Date(weekStart)
  const year = date.getFullYear()
  const week = getWeekNumber(date)
  return `${year}-W${week.toString().padStart(2, '0')}`
}

export const formatWeekRange = (weekStart: string) => {
  const start = new Date(weekStart)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return `${formatDate(weekStart)} - ${formatDate(end.toISOString().split('T')[0])}`
}

export const getDayName = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', { weekday: 'long' })
}

export const getStatusClass = (status: string) => ({
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  approved: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  invoiced: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
}[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300')

export const getStatusLabel = (status: string) => ({
  draft: 'Brouillon',
  submitted: 'Soumise',
  approved: 'Approuvée',
  invoiced: 'Facturée',
  rejected: 'Rejetée',
}[status] || status)


export const getClientStatusColor = (hours: number) =>
  hours === 0 ? 'bg-gray-400' : hours < 20 ? 'bg-yellow-400' : hours < 40 ? 'bg-blue-400' : 'bg-green-400'