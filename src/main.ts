import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import { ClockIcon } from '@heroicons/vue/24/outline';
import fontawesomePlugin from '@/plugins/fontawesome';
import './style.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(fontawesomePlugin);
app.component('ClockIcon', ClockIcon);

app.mount('#app')