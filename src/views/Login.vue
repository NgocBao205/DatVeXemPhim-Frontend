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
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                :minlength="isRegister ? 8 : 1"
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

          <!-- Confirm Password (Register only) -->
          <div v-if="isRegister">
            <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Xác nhận mật khẩu <span class="text-cinema-crimson">*</span>
            </label>
            <div class="relative">
              <input
                v-model="form.confirm_password"
                :type="showConfirmPassword ? 'text' : 'password'"
                required
                minlength="8"
                placeholder="••••••••"
                class="w-full pl-4 pr-11 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                :aria-label="showConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'"
                class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-cinema-gold transition-colors focus:outline-none"
              >
                <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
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
            <span>{{ isRegister ? 'Hoàn Tất Đăng Ký Tài Khoản' : 'Đăng Nhập Vào Hệ Thống' }}</span>
          </button>

          <!-- Nút Đăng nhập / Đăng ký nhanh bằng GOOGLE (Google Identity Services) -->
          <div class="relative py-2">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-gray-800"></div></div>
            <div class="relative flex justify-center text-[10px] uppercase font-bold text-gray-500"><span class="bg-cinema-900 px-3">Hoặc tiếp tục với</span></div>
          </div>

          <!-- Nút Google chuẩn từ Google Identity Services SDK -->
          <div class="flex justify-center w-full min-h-[44px]">
            <div id="google-btn" class="w-full flex justify-center"></div>
          </div>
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
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import dayjs from 'dayjs'
import CinemaPosterWall from '../components/CinemaPosterWall.vue'
import { Clapperboard, AlertCircle, CheckCircle2, Loader2, Eye, EyeOff } from 'lucide-vue-next'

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

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const showNewPassword = ref(false)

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
  confirm_password: '',
  fax_number: '' // Honeypot field
})

const toggleMode = () => {
  isRegister.value = !isRegister.value
  showForgotPassword.value = false
  showPassword.value = false
  showConfirmPassword.value = false
  showNewPassword.value = false
  form.confirm_password = ''
  errorMessage.value = ''
  successMessage.value = ''
  suggestAdminPortal.value = false
}

const openForgotPassword = () => {
  showForgotPassword.value = true
  forgotStep.value = 1
  forgotEmail.value = form.email || ''
  showPassword.value = false
  showConfirmPassword.value = false
  showNewPassword.value = false
  errorMessage.value = ''
  successMessage.value = ''
}

const backToLogin = () => {
  showForgotPassword.value = false
  showPassword.value = false
  showConfirmPassword.value = false
  showNewPassword.value = false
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
    showNewPassword.value = false
    form.email = forgotEmail.value
    form.password = resetForm.new_password
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi đổi mật khẩu mới'
  } finally {
    loading.value = false
  }
}

// Callback nhận ID Token từ Google Identity Services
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
      router.push('/')
    }
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Lỗi đăng nhập qua Google'
  } finally {
    loading.value = false
  }
}

const renderGoogleButton = () => {
  const btnContainer = document.getElementById('google-btn')
  if (!btnContainer) return
  if (window.google?.accounts?.id) {
    window.google.accounts.id.initialize({
      client_id: '223381933983-msnabh38kh3tj01fpdq7c7vn890id9om.apps.googleusercontent.com',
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
    // Retry nếu script chưa tải xong
    setTimeout(renderGoogleButton, 300)
  }
}

onMounted(() => {
  nextTick(() => {
    renderGoogleButton()
  })
})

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

    // 5. Kiểm tra Xác nhận mật khẩu
    if (form.password !== form.confirm_password) {
      errorMessage.value = 'Mật khẩu xác nhận không trùng khớp'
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