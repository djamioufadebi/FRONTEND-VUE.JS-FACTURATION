// src/stores/navigation.ts
import { defineStore } from 'pinia'
import { HomeIcon, ClockIcon, UsersIcon, DocumentTextIcon, CurrencyDollarIcon, ChartBarIcon, CogIcon, UserGroupIcon } from '@heroicons/vue/24/outline'

export const useNavigationStore = defineStore('navigation', {
  state: () => ({
    navigationItems: [
      { name: 'Tableau de bord', path: '/dashboard', icon: HomeIcon },
      { name: 'Feuilles de temps', path: '/timesheets', icon: ClockIcon },
      { name: 'Clients', path: '/clients', icon: UsersIcon },
      { name: 'Factures', path: '/invoices', icon: DocumentTextIcon },
      { name: 'Dépenses', path: '/expenses', icon: CurrencyDollarIcon },
      { name: 'Rapports', path: '/reports', icon: ChartBarIcon },
      { name: 'Utilisateurs', path: '/users', icon: UserGroupIcon },
      { name: 'Paramètres', path: '/settings', icon: CogIcon },
    ],
  }),
})