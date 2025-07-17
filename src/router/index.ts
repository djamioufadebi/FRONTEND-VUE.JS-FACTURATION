import { createRouter, createWebHistory, NavigationGuardNext } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { RouteRecordRaw } from 'vue-router';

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
  {
    path: '/register',
    name: 'Register',
    component: () => import(/* webpackChunkName: "auth" */ '../views/auth/RegisterView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    component: () => import(/* webpackChunkName: "dashboard" */ '../layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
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
        path: 'users/:id/edit',
        name: 'EditUser',
        component: () => import(/* webpackChunkName: "users" */ '../views/users/EditUserView.vue')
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
      //Profils de l'utilisateur
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import(/* webpackChunkName: "profiles" */ '../views/users/profiles/UserProfilesView.vue')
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
        component: () => import(/* webpackChunkName: "invoices" */ '../views/invoices/EditInvoiceView.vue')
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
        path: '/reports/financial',
        name: 'FinancialReports',
        component: () => import('../views/reports/FinancialReportsView.vue')
      },
      {
        path: '/reports/invoices',
        name: 'InvoiceReports',
        component: () => import('../views/reports/InvoiceReportsView.vue')
      },
      {
        path: '/reports/expenses',
        name: 'ExpenseReports',
        component: () => import('../views/reports/ExpenseReportsView.vue')
      },
      {
        path: '/reports/clients',
        name: 'ClientReports',
        component: () => import('../views/reports/ClientReportsView.vue')
      },
      {
        path: '/reports/timesheets',
        name: 'TimesheetReports',
        component: () => import('../views/reports/TimesheetReportsView.vue')
      },
      {
        path: '/calendar',
        name: 'Calendar',
        component: () => import(/* webpackChunkName: "calender" */  '../views/calendar/CalendarView.vue')
      },
      {
        path: '/company',
        name: 'CompanyManagement',
        component: () => import(/* webpackChunkName: "company" */ '../views/company/CompanyManagementView.vue')
      },
      {
        path: '/company/:id/show',
        name: 'CompanyDetails',
        component: () => import(/* webpackChunkName: "company_details" */ '../views/company/CompanyDetailView.vue')
      },
      {
            path: '/accept-invitation',
            name: 'AcceptInvitation',
             component: () => import(/* webpackChunkName: "invitations" */ '../views/company/InvitationAcceptedView.vue')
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

 router.beforeEach((to, from, next: NavigationGuardNext) => {
    const authStore = useAuthStore();
    const isRedirecting = to.meta.isRedirecting || false;
    console.log('Navigating to:', to.path, 'From:', from.path, 'Authenticated:', authStore.isAuthenticated, 'IsRedirecting:', isRedirecting);

    if (isRedirecting) {
      console.warn('Redirection en cours, arrêt de la navigation');
      next(false);
      return;
    }

    authStore.initialize().then(() => {
      if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        console.log('Redirection vers /login pour requiresAuth');
        next({ path: '/login', query: { redirect: to.fullPath }, replace: true });
      } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
        console.log('Redirection vers /dashboard pour requiresGuest');
        next({ path: '/dashboard', replace: true });
      } else {
        next();
      }
    }).catch((error) => {
      console.error('Erreur dans le guard:', error);
      authStore.logout(router).then(() => {
        console.log('Redirection vers /login après erreur');
        next({ path: '/login', query: { redirect: to.fullPath }, replace: true });
      });
    });
  });

export default router;