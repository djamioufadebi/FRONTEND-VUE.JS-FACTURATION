
import { createApp } from 'vue'

import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import { debounce } from 'vue-debounce'
import { ClockIcon } from '@heroicons/vue/24/outline';

import './style.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
// Example: Debounce a generic function (you can replace 'fn' with your actual handler)
app.directive('debounce', debounce(function (el: HTMLElement, binding: any) {
  // Your directive logic here
el.addEventListener('input', (event: Event) => {
    binding.value(event);
});
}, 300)) // Délai de 300ms

app.component('ClockIcon', ClockIcon);

app.mount('#app')