import { createApp } from 'vue'
import { createPinia } from 'pinia'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
//import { ptBr } from 'element-plus/lib/locale/index.js'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(ElementPlus /* , { locale: ptBr } */)
app.use(router)

app.mount('#app')
