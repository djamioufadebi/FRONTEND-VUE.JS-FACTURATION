import { defineStore } from 'pinia'

export type FilterBy = 'month' | 'last-month' | 'year' | 'last-year' | 'week' | 'last-week' | 'custom'
export type Currency = 'CAD' | 'USD' | 'XOF'

export const useFilterStore = defineStore('filters', {
  state: () => ({
    filterBy: 'month' as FilterBy,
    client: '' as string,
    currency: 'CAD' as Currency,
    customFilter: { startDate: '', endDate: '' } as { startDate: string; endDate: string },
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
  },
})