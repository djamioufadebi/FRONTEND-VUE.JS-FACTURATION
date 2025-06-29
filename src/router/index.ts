import { createRouter, createWebHistory } from 'vue-router';
import { createPinia } from 'pinia';
import { useAuthStore } from '../stores/auth';
import { RouteRecordRaw } from 'vue-router';

// Créez une instance de Pinia
const pinia = createPinia();

const routes: RouteRecordRaw[] = [
  {
    path: '/landing',
    name: 'Landing',
    component: () => import(/* webpackChunkName: "landing" */ '../views/LandingView.vue'),
    meta: { requiresAuth: false, requiresGuest: false }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import(/* webpackChunkName: "auth" */ '../views/auth/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  /* {
    path: '/register',
    name: 'Register',
    component: () => import(/* webpackChunkName: "auth" */
    // '../views/auth/RegisterView.vue'),
   // meta: { requiresGuest: false }
  //},
  {
    path: '/register',
    name: 'Register',
    component: () => import(/* webpackChunkName: "auth" */ '../views/auth/RegisterView.vue'),
    meta: { requiresGuest: true } // Mis à jour
  },
  {
    path: '/',
    component: () => import(/* webpackChunkName: "dashboard" */ '../layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' }, // Redirige vers /dashboard dans le layout
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import(/* webpackChunkName: "dashboard" */ '../views/DashboardView.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import(/* webpackChunkName: "users" */ '../views/users/UsersView.vue')
      },
      {
        path: 'users/create',
        name: 'CreateUser',
        component: () => import(/* webpackChunkName: "users" */ '../views/users/CreateUserView.vue')
      },
      {
        path: 'users/:id/show',
        name: 'UserDetail',
        component: () => import(/* webpackChunkName: "users" */ '../views/users/UserDetailView.vue')
      },
      {
        path: 'timesheets',
        name: 'Timesheets',
        component: () => import(/* webpackChunkName: "timesheets" */ '../views/timesheets/TimesheetsView.vue')
      },
      {
        path: 'timesheets/create',
        name: 'createTimesheet',
        component: () => import(/* webpackChunkName: "timesheets" */ '../views/timesheets/CreateTimesheetView.vue')
      },
      {
        path: 'timesheets/:id/show',
        name: 'TimesheetDetail',
        component: () => import(/* webpackChunkName: "timesheets" */ '../views/timesheets/TimesheetDetailView.vue')
      },
      {
        path: 'clients',
        name: 'Clients',
        component: () => import(/* webpackChunkName: "clients" */ '../views/clients/ClientsView.vue')
      },
      {
        path: 'clients/create',
        name: 'CreateClient',
        component: () => import(/* webpackChunkName: "clients" */ '../views/clients/CreateClientView.vue')
      },
      {
        path: 'clients/:id/edit',
        name: 'EditClient',
        component: () => import(/* webpackChunkName: "clients" */ '../views/clients/EditClientView.vue')
      },
      {
        path: 'clients/:id/show',
        name: 'ClientDetail',
        component: () => import(/* webpackChunkName: "clients" */ '../views/clients/ClientDetailView.vue')
      },
      {
        path: 'invoices',
        name: 'Invoices',
        component: () => import(/* webpackChunkName: "invoices" */ '../views/invoices/InvoicesView.vue')
      },
      {
        path: 'invoices/create',
        name: 'CreateInvoice',
        component: () => import(/* webpackChunkName: "invoices" */ '../views/invoices/CreateInvoiceView.vue')
      },
      {
        path: 'invoices/:id/show',
        name: 'InvoiceDetail',
        component: () => import(/* webpackChunkName: "invoices" */ '../views/invoices/InvoiceDetailView.vue')
      },
      {
        path: 'invoices/:id/edit',
        name: 'EditInvoice',
        component: () => import(/* webpackChunkName: "invoices" */ '../views/invoices/InvoiceDetailView.vue')
      },
      {
        path: 'expenses',
        name: 'Expenses',
        component: () => import(/* webpackChunkName: "expenses" */ '../views/expenses/ExpensesView.vue')
      },
      {
        path: 'expenses/create',
        name: 'CreateExpense',
        component: () => import(/* webpackChunkName: "expenses" */ '../views/expenses/CreateExpenseView.vue')
      },
      {
        path: 'expenses/:id/show',
        name: 'ExpenseDetail',
        component: () => import(/* webpackChunkName: "expenses" */ '../views/expenses/ExpenseDetailView.vue')
      },
      {
        path: 'expenses/:id/edit',
        name: 'ExpenseEdit',
        component: () => import(/* webpackChunkName: "expenses" */ '../views/expenses/ExpenseEditView.vue')
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import(/* webpackChunkName: "reports" */ '../views/reports/ReportsView.vue')
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import(/* webpackChunkName: "settings" */ '../views/SettingsView.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import(/* webpackChunkName: "notfound" */ '../views/NotFound.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

/*     router.beforeEach(async (to, from, next) => {
        const authStore = useAuthStore();
        try {
        await authStore.initialize();
        if (to.meta.requiresAuth && !authStore.isAuthenticated) {
            next({ path: '/login', query: { redirect: to.fullPath } });
        } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
            next('/dashboard');
        } else {
            next();
        }
        } catch (error) {
        console.error('Erreur dans le guard:', error);
        await authStore.logout();
        next('/login');
        }
    }); */

router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore(pinia);
    try {
      await authStore.initialize(); // Remplace checkAuth pour une synchronisation complète
      if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/login');
      } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
        next('/login');
      } else if (authStore.isAuthenticated && (from.path === '/login' || from.path === '/register')) {
        next('/dashboard');
      } else {
        next();
      }
    } catch (error) {
      console.error('Erreur dans le guard:', error);
      next('/login');
    }
});



export default router;