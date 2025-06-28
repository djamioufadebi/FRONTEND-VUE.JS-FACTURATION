import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
/* import { createPinia } from 'pinia' */

// Créez une instance de Pinia
/* const pinia = createPinia() */

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/auth/RegisterView.vue'),
    meta: { requiresGuest: false }
  },
  {
    path: '/',
    component: () => import('../layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard'
      },
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/DashboardView.vue')
      },
      {
        path: '/users',
        name: 'Users',
        component: () => import('../views/users/UsersView.vue')
      },
      {
        path: '/users/create',
        name: 'CreateUser',
        component: () => import('../views/users/CreateUserView.vue')
      },
      {
        path: '/users/:id',
        name: 'UserDetail',
        component: () => import('../views/users/UserDetailView.vue')
      },
      {
        path: '/timesheets',
        name: 'Timesheets',
        component: () => import('../views/timesheets/TimesheetsView.vue')
      },
      {
        path: '/timesheets/create',
        name: 'createTimesheet',
        component: () => import('../views/timesheets/CreateTimesheetView.vue')
      },
      {
        path: '/timesheets/:id',
        name: 'TimesheetDetail',
        component: () => import('../views/timesheets/TimesheetDetailView.vue')
      },
      {
        path: '/clients',
        name: 'Clients',
        component: () => import('../views/clients/ClientsView.vue')
      },
      {
        path: '/clients/create',
        name: 'CreateClient',
        component: () => import('../views/clients/CreateClientView.vue')
      },
      {
        path: '/clients/:id/edit',
        name: 'EditClient',
        component: () => import('../views/clients/EditClientView.vue')
      },
      {
        path: '/clients/:id',
        name: 'ClientDetail',
        component: () => import('../views/clients/ClientDetailView.vue')
      },
      {
        path: '/invoices',
        name: 'Invoices',
        component: () => import('../views/invoices/InvoicesView.vue')
      },
      {
        path: '/invoices/create',
        name: 'CreateInvoice',
        component: () => import('../views/invoices/CreateInvoiceView.vue')
      },
      {
        path: '/invoices/:id/show',
        name: 'InvoiceDetail',
        component: () => import('../views/invoices/InvoiceDetailView.vue')
      },
      {
        path: '/invoices/:id/edit',
        name: 'EditInvoice',
        component: () => import('../views/invoices/InvoiceDetailView.vue')
      },
      {
        path: '/expenses',
        name: 'Expenses',
        component: () => import('../views/expenses/ExpensesView.vue')
      },
      {
        path: '/expenses/create',
        name: 'CreateExpense',
        component: () => import('../views/expenses/CreateExpenseView.vue')
      },
      {
        path: '/expenses/:id/show',
        name: 'ExpenseDetail',
        component: () => import('../views/expenses/ExpenseDetailView.vue')
      },
      {
        path: '/expenses/:id/edit',
        name: 'ExpenseEdit',
        component: () => import('../views/expenses/ExpenseEditView.vue')
      },
      {
        path: '/reports',
        name: 'Reports',
        component: () => import('../views/reports/ReportsView.vue')
      },
      {
        path: '/settings',
        name: 'Settings',
        component: () => import('../views/SettingsView.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router