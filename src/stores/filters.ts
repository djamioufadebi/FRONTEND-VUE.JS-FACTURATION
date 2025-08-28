import { defineStore } from 'pinia'

export type FilterBy = 'month' | 'last-month' | 'last-3-months' | 'last-6-months' | 'last-12-months' | 'year' | 'last-year' | 'week' | 'last-week' | 'custom'
export type Currency = 'CAD' | 'USD' | 'XOF'

export const useFilterStore = defineStore('filters', {
  state: () => ({
    filterBy: 'month' as FilterBy,
    client: '' as string,
    currency: 'CAD' as Currency,
    customFilter: { startDate: '', endDate: '' } as { startDate: string; endDate: string },
    last3Months: { startDate: '', endDate: '' } as { startDate: string; endDate: string },
    last6Months: { startDate: '', endDate: '' } as { startDate: string; endDate: string },
    last12Months: { startDate: '', endDate: '' } as { startDate: string; endDate: string },
  }),
  actions: {
    setFilterBy(value: FilterBy) {
      this.filterBy = value
    },
    setClient(value: string) {
      this.client = value
    },
    setCurrency(value: Currency) {
      this.currency = value
    },
    setCustomFilter(value: { startDate: string; endDate: string }) {
      this.customFilter = value
    },
    setLast3Months(value: { startDate: string; endDate: string }) {
      this.last3Months = value
    },
    setLast6Months(value: { startDate: string; endDate: string }) {
      this.last6Months = value
    },
    setLast12Months(value: { startDate: string; endDate: string }) {
      this.last12Months = value
    },
  },
})