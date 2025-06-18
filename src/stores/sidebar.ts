import { defineStore } from 'pinia'

export const useSidebarStore = defineStore('sidebar', {
  state: () => ({
    isOpen: true, // Ouvert par défaut sur desktop
    isCollapsed: false, // Non rétracté par défaut
  }),
  actions: {
    setOpen(value: boolean) {
      this.isOpen = value
    },
    setCollapsed(value: boolean) {
      this.isCollapsed = value
    },
    toggle() {
      this.isOpen = !this.isOpen
    },
    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed
    },
  },
})