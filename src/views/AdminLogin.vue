<template>
  <div class="min-h-screen flex items-center justify-center px-4 bg-cinema-950">
    <div class="w-full max-w-md">
      <!-- Portal Brand -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 to-cinema-gold shadow-2xl shadow-amber-500/20 mb-4">
          <ShieldAlert class="w-8 h-8 text-cinema-950 font-black" />
        </div>
        <h2 class="text-2xl font-black tracking-wide text-white">CỔNG QUẢN TRỊ NỘI BỘ</h2>
        <p class="text-xs text-amber-400/90 font-medium tracking-wider uppercase mt-1">
          Dành riêng cho Quản trị viên & Nhân viên kỹ thuật
        </p>
      </div>

      <!-- Login Box -->
      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
        <div 
          v-if="errorMessage" 
          class="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-sm"
        >
          <AlertCircle class="w-5 h-5 shrink-0 mt-0.5" />
          <span>{{ errorMessage }}</span>
        </div>

        <form @submit.prevent="handleAdminLogin" class="space-y-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Email Quản Trị</label>
            <input
              v-model="email"
              type="email"
              required
              placeholder="admin@cinevie.com"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
            />
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Mật khẩu xác thực</label>
            <input
              v-model="password"
              type="password"
              required
              placeholder="••••••••"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm text-cinema-950 bg-gradient-to-r from-amber-400 to-cinema-gold hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>Xác Thực Quyền Quản Trị</span>
          </button>
        </form>

        <div class="mt-6 text-center">
          <router-link to="/" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            ← Quay về trang chủ người dùng
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { ShieldAlert, AlertCircle, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

const handleAdminLogin = async () => {
  errorMessage.value = ''
  loading.value = true

  const res = await authStore.login(email.value, password.value)
  if (res.success) {
    if (res.user.role === 'Admin') {
      router.push('/admin/dashboard')
    } else {
      authStore.logout()
      errorMessage.value = 'Tài khoản của bạn không có đặc quyền Quản trị viên (Admin)!'
    }
  } else {
    errorMessage.value = res.error
  }
  loading.value = false
}
</script>
