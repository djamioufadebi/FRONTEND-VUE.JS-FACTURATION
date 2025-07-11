 import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import App from './App.vue';
import { ClockIcon } from '@heroicons/vue/24/outline';
import { useAuthStore } from './stores/auth';
import './style.css';
import 'vue-toastification/dist/index.css';
import 'sweetalert2/dist/sweetalert2.min.css';
import Toast,{ POSITION } from 'vue-toastification';

const toastOptions = {
    position: POSITION.TOP_RIGHT,
    timeout: 5000,
    closeOnClick: true,
    pauseOnFocusLoss: true,
    pauseOnHover: true,
    draggable: true,
    draggablePercent: 0.6,
    showCloseButtonOnHover: false,
    hideProgressBar: false,
    icon: true,
  };

const app = createApp(App);
const pinia = createPinia();

const authStore = useAuthStore(pinia);
authStore.initialize().then(() => {
  app.use(pinia);
  app.use(router);
  app.use(Toast, toastOptions);

  app.component('ClockIcon', ClockIcon);
  app.mount('#app');
}).catch((error) => {
  console.error('Erreur lors de l\'initialisation de l\'auth:', error);
  app.use(pinia);
  app.use(router);
  app.component('ClockIcon', ClockIcon);
  app.mount('#app');
});


/* import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import App from './App.vue';
import { ClockIcon } from '@heroicons/vue/24/outline';
import { useAuthStore } from './stores/auth';
import './style.css';
import 'vue-toastification/dist/index.css';
import 'sweetalert2/dist/sweetalert2.min.css';
import Toast, { POSITION } from 'vue-toastification';

import 'core-js/stable';
import 'regenerator-runtime/runtime';

const toastOptions = {
  position: POSITION.TOP_RIGHT,
  timeout: 5000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  icon: true,
};

const app = createApp(App);
const pinia = createPinia();

const authStore = useAuthStore(pinia);


authStore.initialize()
  .then(() => {
    setupApp();
  })
  .catch((error) => {
    console.error('Erreur lors de l\'initialisation de l\'auth:', error);
    setupApp();
  });

function setupApp() {
  app.use(pinia);
  app.use(router);
  app.use(Toast, toastOptions);
  app.component('ClockIcon', ClockIcon);
  app.mount('#app');
} */