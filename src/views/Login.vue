<template>
  <!-- Full Screen Animated Poster Wallpaper Background -->
  <div class="relative min-h-[92vh] flex items-center justify-center px-4 py-12 overflow-hidden">
    <!-- Cinema Poster Wall Component: Nhiều hàng ảnh chạy đối chiều trái/phải, sắc nét, chân thực -->
    <CinemaPosterWall />

    <!-- Main Card Container -->
    <div class="relative z-10 w-full max-w-lg">
      <!-- Top Card Brand -->
      <div class="text-center mb-6">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold shadow-2xl shadow-cinema-crimson/30 mb-3 border border-white/10">
          <Clapperboard class="w-7 h-7 text-white" />
        </div>
        <h2 class="text-2xl font-black tracking-wide text-white drop-shadow">
          {{ showForgotPassword ? 'Khôi Phục Mật Khẩu' : (isRegister ? 'Tạo Tài Khoản Thành Viên' : 'Chào Mừng Trở Lại') }}
        </h2>
        <p class="text-xs text-gray-300 mt-1 drop-shadow">
          {{ showForgotPassword ? 'Nhập email đã đăng ký để nhận mã OTP xác thực' : (isRegister ? 'Đăng ký thành viên CINEVIE để nhận điểm tích lũy và đặc quyền xem phim' : 'Đăng nhập vào hệ thống dành cho Khách hàng & Nhân viên') }}
        </p>
      </div>

      <!-- Main Box -->
      <div class="bg-cinema-900/90 border border-gray-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <!-- Error Alert -->
        <div 
          v-if="errorMessage" 
          class="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-xs"
        >
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
          <div class="space-y-1">
            <p>{{ errorMessage }}</p>
            <router-link 
              v-if="suggestAdminPortal" 
              to="/portal-qtv-99x" 
              class="inline-flex items-center gap-1 font-bold text-cinema-gold underline hover:text-amber-300 mt-1"
            >
              Chuyển đến Cổng Đăng Nhập Quản Trị Viên →
            </router-link>
          </div>
        </div>

        <!-- Success Alert -->
        <div 
          v-if="successMessage" 
          class="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-emerald-400 text-xs"
        >
          <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ successMessage }}</span>
        </div>

        <!-- FORM KHÔI PHỤC MẬT KHẨU (FORGOT PASSWORD) -->
        <div v-if="showForgotPassword" class="space-y-4 text-xs">
          <!-- Bước 1: Gửi yêu cầu OTP -->
          <div v-if="forgotStep === 1" class="space-y-4">
            <div>
              <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Địa chỉ Email của bạn <span class="text-cinema-crimson">*</span>
              </label>
              <input
                v-model="forgotEmail"
                type="email"
                required
                placeholder="tenban@gmail.com"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
              />
            </div>

            <button
              @click="handleRequestOtp"
              :disabled="loading"
              class="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
              <span>Gửi Mã Xác Thực OTP</span>
            </button>
          </div>

          <!-- Bước 2: Nhập OTP và Mật khẩu mới -->
          <div v-else class="space-y-4">
            <div class="p-3 rounded-xl bg-cinema-950/80 border border-gray-800 text-[11px] text-gray-400">
              Mã xác thực OTP đã được gửi đến: <b class="text-white">{{ forgotEmail }}</b>
            </div>

            <div>
              <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Mã OTP (6 chữ số) <span class="text-cinema-crimson">*</span>
              </label>
              <input
                v-model="resetForm.otp"
                type="text"
                maxlength="6"
                placeholder="123456"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white text-center text-sm font-mono tracking-widest focus:outline-none focus:border-cinema-gold"
              />
            </div>

            <div>
              <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Mật Khẩu Mới (≥8 ký tự & có ký tự đặc biệt) <span class="text-cinema-crimson">*</span>
              </label>
              <input
                v-model="resetForm.new_password"
                type="password"
                placeholder="••••••••"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>

            <button
              @click="handleResetPassword"
              :disabled="loading"
              class="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 active:scale-[0.99] transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
              <span>Xác Nhận Đổi Mật Khẩu Mới</span>
            </button>
          </div>

          <div class="pt-3 text-center">
            <button
              type="button"
              @click="backToLogin"
              class="text-cinema-gold hover:underline font-semibold"
            >
              ← Quay lại đăng nhập
            </button>
          </div>
        </div>

        <!-- FORM ĐĂNG NHẬP / ĐĂNG KÝ CHÍNH -->
        <form v-else @submit.prevent="handleSubmit" class="space-y-4 text-xs">
          <!-- Honeypot Bot Trap (Ẩn hoàn toàn với người dùng) -->
          <input 
            type="text" 
            name="fax_number" 
            v-model="form.fax_number" 
            style="display:none !important; position:absolute; left:-9999px;" 
            tabindex="-1" 
            autocomplete="off" 
          />

          <!-- Full Name (Register only) -->
          <div v-if="isRegister">
            <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Họ và tên <span class="text-cinema-crimson">*</span>
            </label>
            <input
              v-model="form.full_name"
              type="text"
              required
              minlength="2"
              placeholder="Nguyễn Văn A"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
          </div>

          <!-- Email -->
          <div>
            <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Địa chỉ Email <span class="text-cinema-crimson">*</span>
            </label>
            <input
              v-model="form.email"
              type="email"
              required
              placeholder="tenban@gmail.com"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
          </div>

          <!-- Phone & Date of Birth (Register only - 2 Columns) -->
          <div v-if="isRegister" class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Số điện thoại <span class="text-cinema-crimson">*</span>
              </label>
              <input
                v-model="form.phone"
                type="tel"
                required
                placeholder="0912345678"
                pattern="^(0|\+84)[3|5|7|8|9][0-9]{8}$"
                title="Số điện thoại gồm 10 chữ số (VD: 0912345678)"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 font-mono focus:outline-none focus:border-cinema-gold transition-all"
              />
            </div>

            <div>
              <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
                Ngày sinh <span class="text-cinema-crimson">*</span>
              </label>
              <input
                v-model="form.date_of_birth"
                type="date"
                required
                :max="maxBirthDate"
                class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white font-mono focus:outline-none focus:border-cinema-gold transition-all"
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block font-bold uppercase tracking-wider text-gray-300">
                Mật khẩu <span class="text-cinema-crimson">*</span>
              </label>
              <button 
                v-if="!isRegister"
                type="button"
                @click="openForgotPassword"
                class="text-[11px] text-cinema-gold hover:underline"
              >
                Quên mật khẩu?
              </button>
              <span v-else class="text-[10px] text-gray-400">
                Tối thiểu 8 ký tự & có ký tự đặc biệt
              </span>
            </div>
            <input
              v-model="form.password"
              type="password"
              required
              :minlength="isRegister ? 8 : 1"
              placeholder="••••••••"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full mt-3 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>{{ isRegister ? 'Hoàn Tất Đăng Ký Tài Khoản' : 'Đăng Nhập Vào Hệ Thống' }}</span>
          </button>

          <!-- Nút Đăng nhập / Đăng ký nhanh bằng GOOGLE (OAuth2 Preview) -->
          <div class="relative py-2">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-gray-800"></div></div>
            <div class="relative flex justify-center text-[10px] uppercase font-bold text-gray-500"><span class="bg-cinema-900 px-3">Hoặc tiếp tục với</span></div>
          </div>

          <button
            type="button"
            @click="handleGoogleSignIn"
            class="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-cinema-950 hover:bg-gray-800 border border-gray-700 transition-all flex items-center justify-center gap-2.5 active:scale-[0.99]"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Đăng nhập nhanh với Google</span>
          </button>
        </form>

        <!-- Toggle Switch Register/Login -->
        <div v-if="!showForgotPassword" class="mt-6 pt-5 border-t border-gray-800 text-center text-xs">
          <p class="text-gray-400">
            {{ isRegister ? 'Đã có tài khoản thành viên?' : 'Chưa có tài khoản CINEVIE?' }}
            <button
              type="button"
              @click="toggleMode"
              class="ml-1 text-cinema-gold font-bold hover:underline"
            >
              {{ isRegister ? 'Đăng nhập ngay' : 'Đăng ký thành viên' }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import dayjs from 'dayjs'
import CinemaPosterWall from '../components/CinemaPosterWall.vue'
import { Clapperboard, AlertCircle, CheckCircle2, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const isRegister = ref(false)
const showForgotPassword = ref(false)
const forgotStep = ref(1)
const forgotEmail = ref('')
const resetForm = reactive({
  otp: '',
  new_password: ''
})

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const suggestAdminPortal = ref(false)

const maxBirthDate = computed(() => {
  return dayjs().subtract(6, 'year').format('YYYY-MM-DD')
})

const form = reactive({
  full_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  password: '',
  fax_number: '' // Honeypot field
})

const toggleMode = () => {
  isRegister.value = !isRegister.value
  showForgotPassword.value = false
  errorMessage.value = ''
  successMessage.value = ''
  suggestAdminPortal.value = false
}

const openForgotPassword = () => {
  showForgotPassword.value = true
  forgotStep.value = 1
  forgotEmail.value = form.email || ''
  errorMessage.value = ''
  successMessage.value = ''
}

const backToLogin = () => {
  showForgotPassword.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

// Xử lý gửi mã OTP quên mật khẩu
const handleRequestOtp = async () => {
  if (!forgotEmail.value) {
    errorMessage.value = 'Vui lòng nhập email của bạn'
    return
  }
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    const res = await api.post('/auth/forgot-password', { email: forgotEmail.value })
    successMessage.value = res.data.message || 'Mã OTP đã được gửi thành công!'
    forgotStep.value = 2
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi gửi yêu cầu khôi phục'
  } finally {
    loading.value = false
  }
}

// Xử lý đổi mật khẩu mới bằng OTP
const handleResetPassword = async () => {
  if (!resetForm.otp || !resetForm.new_password) {
    errorMessage.value = 'Vui lòng nhập đầy đủ mã OTP và mật khẩu mới'
    return
  }
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    const res = await api.post('/auth/reset-password', {
      email: forgotEmail.value,
      otp: resetForm.otp,
      new_password: resetForm.new_password
    })
    alert(res.data.message || 'Đổi mật khẩu thành công!')
    showForgotPassword.value = false
    form.email = forgotEmail.value
    form.password = resetForm.new_password
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi đổi mật khẩu mới'
  } finally {
    loading.value = false
  }
}

// Xử lý Đăng nhập nhanh Google (Mockup Demo theo chuẩn OAuth2)
const handleGoogleSignIn = async () => {
  loading.value = true
  errorMessage.value = ''
  try {
    // Giả lập tài khoản Google nhận được từ Google OAuth Identity SDK
    const mockGoogleProfile = {
      email: 'khachhang.google@gmail.com',
      full_name: 'Khách Hàng Google',
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150',
      google_id: 'google_123456789'
    }

    const res = await api.post('/auth/google', mockGoogleProfile)
    if (res.data?.token) {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      localStorage.setItem('userRole', res.data.user.role)
      authStore.user = res.data.user
      authStore.token = res.data.token
      authStore.userRole = res.data.user.role
      router.push('/')
    }
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi đăng nhập bằng Google'
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  suggestAdminPortal.value = false
  loading.value = true

  if (isRegister.value) {
    // 1. Kiểm tra Email
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/
    if (!emailRegex.test(form.email.trim())) {
      errorMessage.value = 'Địa chỉ email không đúng định dạng (Ví dụ: tenban@gmail.com)'
      loading.value = false
      return
    }

    // 2. Kiểm tra Số điện thoại (bắt buộc)
    if (!form.phone || !form.phone.trim()) {
      errorMessage.value = 'Vui lòng nhập số điện thoại'
      loading.value = false
      return
    }
    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/
    if (!phoneRegex.test(form.phone.trim())) {
      errorMessage.value = 'Số điện thoại không đúng chuẩn 10 chữ số (Ví dụ: 0912345678)'
      loading.value = false
      return
    }

    // 3. Kiểm tra Ngày sinh (bắt buộc)
    if (!form.date_of_birth) {
      errorMessage.value = 'Vui lòng chọn ngày sinh của bạn'
      loading.value = false
      return
    }
    const birth = dayjs(form.date_of_birth)
    const today = dayjs()
    if (birth.isAfter(today)) {
      errorMessage.value = 'Ngày sinh không thể nằm trong tương lai'
      loading.value = false
      return
    }
    if (today.diff(birth, 'year') < 6) {
      errorMessage.value = 'Thành viên phải từ đủ 6 tuổi trở lên'
      loading.value = false
      return
    }

    // 4. Kiểm tra Mật khẩu: Tối thiểu 8 ký tự và có ký tự đặc biệt
    if (form.password.length < 8) {
      errorMessage.value = 'Mật khẩu phải chứa ít nhất 8 ký tự'
      loading.value = false
      return
    }
    const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
    if (!specialCharRegex.test(form.password)) {
      errorMessage.value = 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (!, @, #, $, %,...)'
      loading.value = false
      return
    }

    const res = await authStore.register({
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      date_of_birth: form.date_of_birth,
      password: form.password,
      fax_number: form.fax_number
    })

    if (res.success) {
      successMessage.value = 'Đăng ký tài khoản thành công! Tự động đăng nhập...'
      setTimeout(async () => {
        const loginRes = await authStore.login(form.email, form.password, 'client')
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
    // Đăng nhập tại form khách hàng & nhân viên (portal: 'client')
    const res = await authStore.login(form.email, form.password, 'client')
    if (res.success) {
      if (res.user.role === 'Staff') {
        router.push('/staff/pos')
      } else {
        router.push('/')
      }
    } else {
      errorMessage.value = res.error
      if (res.role === 'Admin') {
        suggestAdminPortal.value = true
      }
    }
    loading.value = false
  }
}
</script>
