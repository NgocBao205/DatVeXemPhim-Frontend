<template>
  <div class="min-h-[85vh] flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-lg">
      <!-- Top Card Brand -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold shadow-xl shadow-cinema-crimson/25 mb-4">
          <Clapperboard class="w-7 h-7 text-white" />
        </div>
        <h2 class="text-2xl font-black tracking-wide text-white">
          {{ isRegister ? 'Tạo Tài Khoản Thành Viên' : 'Chào Mừng Trở Lại' }}
        </h2>
        <p class="text-sm text-gray-400 mt-1">
          {{ isRegister ? 'Đăng ký nhận điểm tích lũy và ưu đãi xem phim độc quyền' : 'Đăng nhập vào hệ thống đặt vé CINEVIE' }}
        </p>
      </div>

      <!-- Main Box -->
      <div class="bg-cinema-900/90 border border-gray-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
        <!-- Error Alert -->
        <div 
          v-if="errorMessage" 
          class="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-sm"
        >
          <AlertCircle class="w-5 h-5 shrink-0 mt-0.5" />
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Success Alert -->
        <div 
          v-if="successMessage" 
          class="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-emerald-400 text-sm"
        >
          <CheckCircle2 class="w-5 h-5 shrink-0 mt-0.5" />
          <span>{{ successMessage }}</span>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Full Name (Register only) -->
          <div v-if="isRegister">
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Họ và tên <span class="text-cinema-crimson">*</span>
            </label>
            <input
              v-model="form.full_name"
              type="text"
              required
              placeholder="Nguyễn Văn A"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold transition-all"
            />
          </div>

          <!-- Email -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Địa chỉ Email <span class="text-cinema-crimson">*</span>
            </label>
            <input
              v-model="form.email"
              type="email"
              required
              placeholder="tenban@gmail.com"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold transition-all"
            />
          </div>

          <!-- Phone & Date of Birth (Register only - 2 Columns) -->
          <div v-if="isRegister" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Số điện thoại
              </label>
              <input
                v-model="form.phone"
                type="tel"
                placeholder="0912345678"
                pattern="^(0|\+84)[3|5|7|8|9][0-9]{8}$"
                title="Số điện thoại gồm 10 chữ số (VD: 0912345678)"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold transition-all font-mono"
              />
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Ngày sinh
              </label>
              <input
                v-model="form.date_of_birth"
                type="date"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white text-sm focus:outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold transition-all font-mono"
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Mật khẩu <span class="text-cinema-crimson">*</span>
            </label>
            <input
              v-model="form.password"
              type="password"
              required
              minlength="6"
              placeholder="Tối thiểu 6 ký tự"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold transition-all"
            />
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>{{ isRegister ? 'Hoàn Tất Đăng Ký Tài Khoản' : 'Đăng Nhập Ngay' }}</span>
          </button>
        </form>

        <!-- Toggle Switch Register/Login -->
        <div class="mt-6 pt-6 border-t border-gray-800 text-center">
          <p class="text-sm text-gray-400">
            {{ isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?' }}
            <button
              type="button"
              @click="toggleMode"
              class="ml-1 text-cinema-gold font-semibold hover:underline"
            >
              {{ isRegister ? 'Đăng nhập tại đây' : 'Đăng ký ngay' }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { Clapperboard, AlertCircle, CheckCircle2, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const isRegister = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive({
  full_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  password: ''
})

const toggleMode = () => {
  isRegister.value = !isRegister.value
  errorMessage.value = ''
  successMessage.value = ''
}

const handleSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  // Validation cơ bản phía client
  if (isRegister.value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email.trim())) {
      errorMessage.value = 'Địa chỉ email không đúng định dạng (Ví dụ: tenban@gmail.com)'
      loading.value = false
      return
    }

    if (form.phone && form.phone.trim()) {
      const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/
      if (!phoneRegex.test(form.phone.trim())) {
        errorMessage.value = 'Số điện thoại không đúng chuẩn 10 chữ số (Ví dụ: 0912345678)'
        loading.value = false
        return
      }
    }

    const res = await authStore.register({
      full_name: form.full_name,
      email: form.email,
      phone: form.phone || null,
      date_of_birth: form.date_of_birth || null,
      password: form.password
    })

    if (res.success) {
      successMessage.value = 'Đăng ký tài khoản thành công! Tự động đăng nhập...'
      setTimeout(async () => {
        const loginRes = await authStore.login(form.email, form.password)
        if (loginRes.success) {
          router.push('/')
        } else {
          isRegister.value = false
          loading.value = false
        }
      }, 1000)
    } else {
      errorMessage.value = res.error
      loading.value = false
    }
  } else {
    const res = await authStore.login(form.email, form.password)
    if (res.success) {
      if (res.user.role === 'Admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/')
      }
    } else {
      errorMessage.value = res.error
    }
    loading.value = false
  }
}
</script>
