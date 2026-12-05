<template>
  <!-- Full Screen Animated Poster Wallpaper Background -->
  <div class="relative min-h-[92vh] flex items-center justify-center px-4 py-12 overflow-hidden">
    <CinemaPosterWall />

    <!-- Main Card Container -->
    <div class="relative z-10 w-full max-w-lg">
      <!-- Top Card Brand -->
      <div class="text-center mb-6">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold shadow-2xl shadow-cinema-crimson/30 mb-3 border border-white/10">
          <Clapperboard class="w-7 h-7 text-white" />
        </div>
        <h2 class="text-2xl font-black tracking-wide text-white drop-shadow">
          {{ showForgotPassword ? 'Khôi Phục Mật Khẩu' : 'Chào Mừng Trở Lại' }}
        </h2>
        <p class="text-xs text-gray-300 mt-1 drop-shadow">
          {{ showForgotPassword ? 'Nhập email đã đăng ký để nhận mã OTP xác thực' : 'Đăng nhập vào hệ thống dành cho Khách hàng & Nhân viên' }}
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
              :to="adminPortalPath" 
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

        <!-- FORM KHÔI PHỤC MẬT KHẨU -->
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
              <div class="relative">
                <input
                  v-model="resetForm.new_password"
                  :type="showNewPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  class="w-full pl-4 pr-11 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold transition-all"
                />
                <button
                  type="button"
                  @click="showNewPassword = !showNewPassword"
                  :aria-label="showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
                  class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-cinema-gold transition-colors focus:outline-none"
                >
                  <EyeOff v-if="showNewPassword" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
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

        <!-- FORM ĐĂNG NHẬP CHÍNH -->
        <form v-else @submit.prevent="handleLogin" class="space-y-4 text-xs">
          <!-- Honeypot Bot Trap -->
          <input 
            type="text" 
            name="fax_number" 
            v-model="form.fax_number" 
            style="display:none !important; position:absolute; left:-9999px;" 
            tabindex="-1" 
            autocomplete="off" 
          />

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

          <!-- Password -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block font-bold uppercase tracking-wider text-gray-300">
                Mật khẩu <span class="text-cinema-crimson">*</span>
              </label>
              <button 
                type="button"
                @click="openForgotPassword"
                class="text-[11px] text-cinema-gold hover:underline"
              >
                Quên mật khẩu?
              </button>
            </div>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                placeholder="••••••••"
                class="w-full pl-4 pr-11 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
                class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-cinema-gold transition-colors focus:outline-none"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full mt-3 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <span>Đăng Nhập Vào Hệ Thống</span>
          </button>

          <!-- Đăng nhập nhanh bằng GOOGLE -->
          <div class="relative py-2">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-gray-800"></div></div>
            <div class="relative flex justify-center text-[10px] uppercase font-bold text-gray-500"><span class="bg-cinema-900 px-3">Hoặc tiếp tục với</span></div>
          </div>

          <div class="flex justify-center w-full min-h-[44px]">
            <div id="google-btn" class="w-full flex justify-center"></div>
          </div>
        </form>

        <!-- Chuyển sang trang Đăng ký -->
        <div v-if="!showForgotPassword" class="mt-6 pt-5 border-t border-gray-800 text-center text-xs">
          <p class="text-gray-400">
            Chưa có tài khoản CINEVIE?
            <router-link
              to="/register"
              class="ml-1 text-cinema-gold font-bold hover:underline"
            >
              Đăng ký thành viên
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import CinemaPosterWall from '../components/CinemaPosterWall.vue'
import { Clapperboard, AlertCircle, CheckCircle2, Loader2, Eye, EyeOff } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showForgotPassword = ref(false)
const forgotStep = ref(1)
const forgotEmail = ref('')
const resetForm = reactive({
  otp: '',
  new_password: ''
})

const showPassword = ref(false)
const showNewPassword = ref(false)

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const suggestAdminPortal = ref(false)
const adminPortalPath = import.meta.env.VITE_ADMIN_PORTAL_PATH || '/portal-qtv-99x'

const form = reactive({
  email: '',
  password: '',
  fax_number: ''
})

const getRedirectTarget = () => {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/'
}

const openForgotPassword = () => {
  showForgotPassword.value = true
  forgotStep.value = 1
  forgotEmail.value = form.email || ''
  showPassword.value = false
  showNewPassword.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

const backToLogin = () => {
  showForgotPassword.value = false
  showPassword.value = false
  showNewPassword.value = false
  errorMessage.value = ''
  successMessage.value = ''
  nextTick(() => renderGoogleButton())
}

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
    showNewPassword.value = false
    form.email = forgotEmail.value
    form.password = resetForm.new_password
    nextTick(() => renderGoogleButton())
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi đổi mật khẩu mới'
  } finally {
    loading.value = false
  }
}

const handleGoogleCredentialResponse = async (response) => {
  loading.value = true
  errorMessage.value = ''
  try {
    if (!response || !response.credential) {
      throw new Error('Không nhận được thông tin xác thực từ Google')
    }
    const res = await api.post('/auth/google', {
      credential: response.credential
    })
    if (res.data?.token) {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      localStorage.setItem('userRole', res.data.user.role)
      authStore.user = res.data.user
      authStore.token = res.data.token
      authStore.userRole = res.data.user.role
      router.push(getRedirectTarget())
    }
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi đăng nhập qua Google'
  } finally {
    loading.value = false
  }
}

const renderGoogleButton = () => {
  const btnContainer = document.getElementById('google-btn')
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  if (!btnContainer || !googleClientId) return

  if (window.google?.accounts?.id) {
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: handleGoogleCredentialResponse,
      auto_select: false
    })
    window.google.accounts.id.renderButton(btnContainer, {
      type: 'standard',
      theme: 'filled_black',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      logo_alignment: 'left',
      width: 320
    })
  } else {
    setTimeout(renderGoogleButton, 300)
  }
}

onMounted(() => {
  nextTick(() => {
    renderGoogleButton()
  })
})

const handleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  suggestAdminPortal.value = false
  loading.value = true

  const res = await authStore.login(form.email, form.password, 'client')
  if (res.success) {
    if (res.user.role === 'Staff') {
      router.push('/staff/pos')
    } else {
      router.push(getRedirectTarget())
    }
  } else {
    errorMessage.value = res.error
    if (res.role === 'Admin') {
      suggestAdminPortal.value = true
    }
  }
  loading.value = false
}
</script>