import { defineStore } from 'pinia'

export const useDashboardViewStore = defineStore('dashboardView', {
  state: () => ({
    isCollapsed: { summary: false, financial: false } as Record<'summary' | 'financial', boolean>,
    isMinimized: { summary: false, financial: false } as Record<'summary' | 'financial', boolean>,
    cardOrder: ['summary', 'financial'] as ('summary' | 'financial')[],
    showDashboardSummary: true,
  }),
  actions: {
    toggleCollapse(card: 'summary' | 'financial') {
      this.isCollapsed[card] = !this.isCollapsed[card]
      this.showDashboardSummary = !Object.values(this.isCollapsed).every(c => c)
    },
    toggleMinimize(card: 'summary' | 'financial') {
      this.isMinimized[card] = !this.isMinimized[card]
    },
    reorderCards(dragged: 'summary' | 'financial', target: 'summary' | 'financial') {
      const draggedIndex = this.cardOrder.indexOf(dragged)
      const targetIndex = this.cardOrder.indexOf(target)
      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newOrder = [...this.cardOrder]
        newOrder.splice(draggedIndex, 1)
        newOrder.splice(targetIndex, 0, dragged)
        this.cardOrder = newOrder
      }
    },
  },
})