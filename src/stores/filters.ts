import { defineStore } from 'pinia'
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from 'date-fns'
import { useClientStore } from './clients'

// On ajoute 'all' pour pouvoir tout afficher
export type FilterBy = 'all' | 'week' | 'month' | 'custom'
export type Currency = 'CAD' | 'USD' | 'XOF'

// NOUVEAU : Interface pour un filtre actif
interface ActiveFilter {
  key: 'period' | 'client' | 'currency';
  label: string;
  value: string;
}

export const useFilterStore = defineStore('filters', {
  state: () => ({
    filterBy: 'all' as FilterBy,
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

    /**
     * NOUVEAU GETTER : Retourne un tableau des filtres actifs pour l'affichage.
     * C'est ici que la magie opère.
     */
    activeFilters(state): ActiveFilter[] {
      const filters: ActiveFilter[] = [];
      const clientStore = useClientStore(); // Accès au store des clients

      // 1. Filtre de période
      if (state.filterBy !== 'all') {
        let periodValue = '';
        switch (state.filterBy) {
          case 'week':
            periodValue = 'Semaine en cours';
            break;
          case 'month':
            periodValue = 'Mois en cours';
            break;
          case 'custom':
            if (state.customStartDate && state.customEndDate) {
              periodValue = `Du ${state.customStartDate} au ${state.customEndDate}`;
            } else if (state.customStartDate) {
              periodValue = `Depuis ${state.customStartDate}`;
            } else if (state.customEndDate) {
              periodValue = `Jusqu'au ${state.customEndDate}`;
            }
            break;
        }
        if (periodValue) {
          filters.push({ key: 'period', label: 'Période', value: periodValue });
        }
      }

      // 2. Filtre de client
      if (state.client) {
        const selectedClient = clientStore.clients.find(c => c.id.toString() === state.client);
        filters.push({
          key: 'client',
          label: 'Client',
          value: selectedClient ? selectedClient.name : `ID: ${state.client}`,
        });
      }

      if (state.currency !== 'CAD') {
         filters.push({ key: 'currency', label: 'Devise', value: state.currency });
      }

      return filters;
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
    /**
     * NOUVELLE ACTION : Supprime un filtre spécifique basé sur sa clé.
     */
    removeFilter(key: 'period' | 'client' | 'currency') {
      switch (key) {
        case 'period':
          this.filterBy = 'all';
          this.customStartDate = '';
          this.customEndDate = '';
          break;
        case 'client':
          this.client = '';
          break;
        case 'currency':
          this.currency = 'CAD';
          break;
      }
    },
    reset() {
      this.filterBy = 'all';
      this.client = '';
      this.currency = 'CAD';
      this.customStartDate = '';
      this.customEndDate = '';
    }
  },
})
