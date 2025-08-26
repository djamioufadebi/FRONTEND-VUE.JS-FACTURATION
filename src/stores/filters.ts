import { defineStore } from 'pinia'

type FilterBy = 'month' | 'last-month' | 'year' | 'last-year' | 'week' | 'last-week' | 'custom'
type Currency = 'CAD' | 'USD' | 'XOF'

export const useFilterStore = defineStore('filters', {
  state: () => ({
    filterBy: 'month' as FilterBy,
    client: '' as string,
    currency: 'CAD' as Currency,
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
  },
})