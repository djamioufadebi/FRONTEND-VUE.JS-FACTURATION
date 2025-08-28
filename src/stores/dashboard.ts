import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'

export interface DashboardWidget {
  id: string
  type: string
  title: string
  position: { x: number; y: number }
  size: { width: number; height: number }
  config: Record<string, any>
  visible: boolean
  minimized: boolean
  refreshInterval?: number
  lastUpdated?: Date
}

export interface DashboardLayout {
  widgets: DashboardWidget[]
  gridColumns: number
  layout: 'grid' | 'list'
  editMode: boolean
  theme: 'light' | 'dark' | 'auto'
  compactMode: boolean
}

export const useDashboardStore = defineStore('dashboard', () => {
  const widgets = ref<DashboardWidget[]>([])
  const gridColumns = ref(4)
  const layout = ref<'grid' | 'list'>('grid')
  const editMode = ref(false)
  const theme = ref<'light' | 'dark' | 'auto'>('auto')
  const compactMode = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Available widget types
  const availableWidgets = [
    {
      type: 'stats-overview',
      name: 'Vue d\'ensemble des statistiques',
      description: 'Affiche les métriques clés de votre activité',
      icon: 'ChartBarIcon',
      category: 'Analytics',
      defaultSize: { width: 2, height: 1 },
      configurable: true
    },
    {
      type: 'recent-invoices',
      name: 'Factures récentes',
      description: 'Liste des dernières factures créées',
      icon: 'DocumentTextIcon',
      category: 'Finance',
      defaultSize: { width: 2, height: 2 },
      configurable: true
    },
    {
      type: 'revenue-chart',
      name: 'Graphique des revenus',
      description: 'Évolution des revenus dans le temps',
      icon: 'ChartLineIcon',
      category: 'Analytics',
      defaultSize: { width: 2, height: 2 },
      configurable: true
    },
    {
      type: 'time-tracking',
      name: 'Suivi du temps',
      description: 'Timer et heures de la semaine courante',
      icon: 'ClockIcon',
      category: 'Productivity',
      defaultSize: { width: 1, height: 1 },
      configurable: true
    },
    {
      type: 'client-list',
      name: 'Liste des clients',
      description: 'Aperçu de vos clients principaux',
      icon: 'UsersIcon',
      category: 'CRM',
      defaultSize: { width: 1, height: 2 },
      configurable: true
    },
    {
      type: 'expense-tracker',
      name: 'Suivi des dépenses',
      description: 'Dépenses récentes et totaux',
      icon: 'CurrencyDollarIcon',
      category: 'Finance',
      defaultSize: { width: 1, height: 1 },
      configurable: true
    },
    {
      type: 'calendar-widget',
      name: 'Calendrier',
      description: 'Événements et rendez-vous à venir',
      icon: 'CalendarIcon',
      category: 'Productivity',
      defaultSize: { width: 2, height: 2 },
      configurable: true
    },
    {
      type: 'quick-actions',
      name: 'Actions rapides',
      description: 'Raccourcis vers les actions fréquentes',
      icon: 'BoltIcon',
      category: 'Productivity',
      defaultSize: { width: 1, height: 1 },
      configurable: false
    },
    {
      type: 'weather-widget',
      name: 'Météo',
      description: 'Conditions météorologiques actuelles',
      icon: 'CloudIcon',
      category: 'Utility',
      defaultSize: { width: 1, height: 1 },
      configurable: true
    },
    {
      type: 'notes-widget',
      name: 'Notes rapides',
      description: 'Bloc-notes pour vos idées',
      icon: 'PencilIcon',
      category: 'Productivity',
      defaultSize: { width: 1, height: 2 },
      configurable: true
    },
    {
      type: 'project-progress',
      name: 'Progression des projets',
      description: 'État d\'avancement de vos projets',
      icon: 'ChartPieIcon',
      category: 'Project Management',
      defaultSize: { width: 2, height: 1 },
      configurable: true
    },
    {
      type: 'notifications-center',
      name: 'Centre de notifications',
      description: 'Notifications et alertes importantes',
      icon: 'BellIcon',
      category: 'Communication',
      defaultSize: { width: 1, height: 2 },
      configurable: true
    }
  ]

  // Computed properties
  const visibleWidgets = computed(() =>
    widgets.value.filter(widget => widget.visible)
  )

  const widgetsByCategory = computed(() => {
    const categories: Record<string, typeof availableWidgets> = {}
    availableWidgets.forEach(widget => {
      if (!categories[widget.category]) {
        categories[widget.category] = []
      }
      categories[widget.category].push(widget)
    })
    return categories
  })

  // Methods
  const addWidget = (widgetConfig: Partial<DashboardWidget>) => {
    const widgetType = availableWidgets.find(w => w.type === widgetConfig.type)
    if (!widgetType) return

    const newWidget: DashboardWidget = {
      id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: widgetConfig.type!,
      title: widgetConfig.title || widgetType.name,
      position: widgetConfig.position || getNextAvailablePosition(),
      size: widgetConfig.size || widgetType.defaultSize,
      config: widgetConfig.config || {},
      visible: true,
      minimized: false,
      refreshInterval: widgetConfig.refreshInterval,
      lastUpdated: new Date()
    }

    widgets.value.push(newWidget)
    saveLayout()
  }

  const removeWidget = (widgetId: string) => {
    const index = widgets.value.findIndex(w => w.id === widgetId)
    if (index !== -1) {
      widgets.value.splice(index, 1)
      saveLayout()
    }
  }

  const updateWidget = (widgetId: string, updates: Partial<DashboardWidget>) => {
    const widget = widgets.value.find(w => w.id === widgetId)
    if (widget) {
      Object.assign(widget, updates, { lastUpdated: new Date() })
      saveLayout()
    }
  }

  const resizeWidget = (widgetId: string, size: { width: number; height: number }) => {
    updateWidget(widgetId, { size })
  }

  const moveWidget = (widgetId: string, position: { x: number; y: number }) => {
    updateWidget(widgetId, { position })
  }

  const toggleWidget = (widgetId: string) => {
    const widget = widgets.value.find(w => w.id === widgetId)
    if (widget) {
      widget.visible = !widget.visible
      saveLayout()
    }
  }

  const minimizeWidget = (widgetId: string) => {
    const widget = widgets.value.find(w => w.id === widgetId)
    if (widget) {
      widget.minimized = !widget.minimized
      saveLayout()
    }
  }

  const duplicateWidget = (widgetId: string) => {
    const widget = widgets.value.find(w => w.id === widgetId)
    if (widget) {
      const duplicate = {
        ...widget,
        id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: `${widget.title} (Copie)`,
        position: getNextAvailablePosition()
      }
      widgets.value.push(duplicate)
      saveLayout()
    }
  }

  const setLayout = (newLayout: 'grid' | 'list') => {
    layout.value = newLayout
    saveLayout()
  }

  const setGridColumns = (columns: number) => {
    gridColumns.value = Math.max(1, Math.min(6, columns))
    saveLayout()
  }

  const toggleEditMode = () => {
    editMode.value = !editMode.value
  }

  const updateSettings = (settings: Partial<DashboardLayout>) => {
    if (settings.gridColumns !== undefined) gridColumns.value = settings.gridColumns
    if (settings.layout !== undefined) layout.value = settings.layout
    if (settings.theme !== undefined) theme.value = settings.theme
    if (settings.compactMode !== undefined) compactMode.value = settings.compactMode
    saveLayout()
  }

  const resetLayout = () => {
    widgets.value = []
    gridColumns.value = 4
    layout.value = 'grid'
    editMode.value = false
    saveLayout()
  }

  const loadDefaultWidgets = () => {
    const defaultWidgets = [
      { type: 'stats-overview', position: { x: 0, y: 0 } },
      { type: 'recent-invoices', position: { x: 2, y: 0 } },
      { type: 'time-tracking', position: { x: 0, y: 1 } },
      { type: 'revenue-chart', position: { x: 1, y: 1 } },
      { type: 'quick-actions', position: { x: 3, y: 1 } }
    ]

    defaultWidgets.forEach(widget => addWidget(widget))
  }

  const getNextAvailablePosition = (): { x: number; y: number } => {
    const occupiedPositions = new Set(
      widgets.value.map(w => `${w.position.x},${w.position.y}`)
    )

    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < gridColumns.value; x++) {
        if (!occupiedPositions.has(`${x},${y}`)) {
          return { x, y }
        }
      }
    }

    return { x: 0, y: widgets.value.length }
  }

  const saveLayout = async () => {
    try {
      const layoutData = {
        widgets: widgets.value,
        gridColumns: gridColumns.value,
        layout: layout.value,
        theme: theme.value,
        compactMode: compactMode.value
      }

      localStorage.setItem('dashboard-layout', JSON.stringify(layoutData))

      // TODO: Save to backend API
      // await api.post('/dashboard/layout', layoutData)
    } catch (err: any) {
      error.value = err.message
    }
  }

  const loadLayout = async () => {
    try {
      loading.value = true
      error.value = null

      // Load from localStorage first
      const saved = localStorage.getItem('dashboard-layout')
      if (saved) {
        const layoutData = JSON.parse(saved)
        widgets.value = layoutData.widgets || []
        gridColumns.value = layoutData.gridColumns || 4
        layout.value = layoutData.layout || 'grid'
        theme.value = layoutData.theme || 'auto'
        compactMode.value = layoutData.compactMode || false
      }

      // TODO: Load from backend API
      // const response = await api.get('/dashboard/layout')
      // if (response.data) { ... }

      // Load default widgets if none exist
      if (widgets.value.length === 0) {
        loadDefaultWidgets()
      }
    } catch (err: any) {
      error.value = err.message
      // Fallback to default widgets
      loadDefaultWidgets()
    } finally {
      loading.value = false
    }
  }

  const exportLayout = () => {
    const layoutData = {
      widgets: widgets.value,
      gridColumns: gridColumns.value,
      layout: layout.value,
      theme: theme.value,
      compactMode: compactMode.value,
      exportedAt: new Date().toISOString()
    }

    const dataStr = JSON.stringify(layoutData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `dashboard-layout-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importLayout = (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const layoutData = JSON.parse(e.target?.result as string)
          widgets.value = layoutData.widgets || []
          gridColumns.value = layoutData.gridColumns || 4
          layout.value = layoutData.layout || 'grid'
          theme.value = layoutData.theme || 'auto'
          compactMode.value = layoutData.compactMode || false
          saveLayout()
          resolve(true)
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsText(file)
    })
  }

  const downloadSummary = (filters: { start_date: string; end_date: string }) => {
    api.get('/dashboard/summary', { responseType: 'blob', params: filters })
      .then(response => {
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', 'summary.pdf')
        document.body.appendChild(link)
        link.click()
        link.remove()
      })
      .catch(error => {
        console.error('Error downloading summary:', error)
      })
  }


  return {
    // State
    widgets,
    gridColumns,
    layout,
    editMode,
    theme,
    compactMode,
    loading,
    error,
    // Computed
    visibleWidgets,
    availableWidgets,
    widgetsByCategory,

    // Methods
    addWidget,
    removeWidget,
    updateWidget,
    resizeWidget,
    moveWidget,
    toggleWidget,
    minimizeWidget,
    duplicateWidget,
    setLayout,
    setGridColumns,
    toggleEditMode,
    updateSettings,
    resetLayout,
    loadDefaultWidgets,
    saveLayout,
    loadLayout,
    exportLayout,
    importLayout,
    downloadSummary
  }
})