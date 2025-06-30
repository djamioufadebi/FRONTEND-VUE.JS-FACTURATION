/* import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import { ClockIcon } from '@heroicons/vue/24/outline';

import './style.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

app.component('ClockIcon', ClockIcon);

app.mount('#app') */

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import App from './App.vue';
import { ClockIcon } from '@heroicons/vue/24/outline';
import { useAuthStore } from './stores/auth';
import './style.css';

const app = createApp(App);
const pinia = createPinia();

// Initialisation avant montage
const authStore = useAuthStore(pinia);
authStore.initialize().then(() => {
  /* console.log('Auth initialized, isAuthenticated:', authStore.isAuthenticated); */
  app.use(pinia);
  app.use(router);
  app.component('ClockIcon', ClockIcon);
  app.mount('#app');
}).catch((error) => {
  console.error('Erreur lors de l\'initialisation de l\'auth:', error);
  app.use(pinia);
  app.use(router);
  app.component('ClockIcon', ClockIcon);
  app.mount('#app');
});