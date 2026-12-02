import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)
const pinia = createPinia()

// Global Error Handler: Bắt lỗi runtime Vue không mong muốn, ngăn sập trắng trang
app.config.errorHandler = (err, instance, info) => {
  console.error('[Vue Global Error]:', err, '\nInfo:', info)
}

app.use(pinia)
app.use(router)
app.mount('#app')
