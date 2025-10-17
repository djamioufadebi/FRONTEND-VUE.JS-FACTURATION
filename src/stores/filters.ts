import { defineStore } from 'pinia'
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from 'date-fns'

// On ajoute 'all' pour pouvoir tout afficher
export type FilterBy = 'all' | 'week' | 'month' | 'custom'
export type Currency = 'CAD' | 'USD' | 'XOF'

export const useFilterStore = defineStore('filters', {
  state: () => ({
    filterBy: 'month' as FilterBy,
    client: '' as string,
    currency: 'CAD' as Currency,
    customStartDate: '',
    customEndDate: '',
  }),
  getters: {
    /**
     * Calcule et retourne la plage de dates en fonction du filtre sélectionné.
     * C'est la source de vérité unique pour les dates.
     */
    dateRange(state): { startDate?: string; endDate?: string } {
      const now = new Date();
      switch (state.filterBy) {
        case 'week':
          return {
            startDate: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
            endDate: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
          };
        case 'month':
          return {
            startDate: format(startOfMonth(now), 'yyyy-MM-dd'),
            endDate: format(endOfMonth(now), 'yyyy-MM-dd'),
          };
        case 'custom':
          return {
            startDate: state.customStartDate || undefined,
            endDate: state.customEndDate || undefined,
          };
        case 'all':
        default:
          // Ne retourne aucune date pour ne pas filtrer
          return { startDate: undefined, endDate: undefined };
      }
    },
  },
  actions: {
    setFilterBy(value: FilterBy) {
      this.filterBy = value;
    },
    setClient(value: string) {
      this.client = value;
    },
    setCurrency(value: Currency) {
      this.currency = value;
    },
    setCustomDateRange(dates: { startDate: string; endDate: string }) {
      this.customStartDate = dates.startDate;
      this.customEndDate = dates.endDate;
    },
    reset() {
        this.filterBy = 'month';
        this.client = '';
        this.currency = 'CAD';
        this.customStartDate = '';
        this.customEndDate = '';
    }
  },
})
