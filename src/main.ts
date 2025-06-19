
import { createApp } from 'vue'

import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
/* import Select2 from 'vue3-select2-component' */
/* import '../plugins/select2' */
/* import 'select2/dist/css/select2.min.css'  */
import './style.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
/* app.component('select2', Select2) */
app.mount('#app')