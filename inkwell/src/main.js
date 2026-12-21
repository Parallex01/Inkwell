import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource-variable/inter'
import '@fontsource/caveat/500.css'
import '@fontsource/caveat/700.css'

import './assets/main.css'
import 'lenis/dist/lenis.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')