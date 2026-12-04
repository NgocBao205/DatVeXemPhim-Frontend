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
          Tạo Tài Khoản Thành Viên
        </h2>
        <p class="text-xs text-gray-300 mt-1 drop-shadow">
          Đăng ký thành viên CINEVIE để nhận điểm tích lũy và đặc quyền xem phim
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
          <span>{{ errorMessage }}</span>
        </div>

        <!-- Success Alert -->
        <div 
          v-if="successMessage" 
          class="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-emerald-400 text-xs"
        >
          <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ successMessage }}</span>
        </div>

        <!-- FORM ĐĂNG KÝ -->
        <form @submit.prevent="handleRegister" class="space-y-4 text-xs">
          <!-- Honeypot Bot Trap -->
          <input 
            type="text" 
            name="fax_number" 
            v-model="form.fax_number" 
            style="display:none !important; position:absolute; left:-9999px;" 
            tabindex="-1" 
            autocomplete="off" 
          />

          <!-- Full Name -->
          <div>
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

          <!-- Phone & Date of Birth -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
              <span class="text-[10px] text-gray-400">
                Tối thiểu 8 ký tự & có ký tự đặc biệt
              </span>
            </div>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="8"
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

          <!-- Confirm Password -->
          <div>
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
            <span>Hoàn Tất Đăng Ký Tài Khoản</span>
          </button>

          <!-- Đăng ký nhanh bằng GOOGLE -->
          <div class="relative py-2">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-gray-800"></div></div>
            <div class="relative flex justify-center text-[10px] uppercase font-bold text-gray-500"><span class="bg-cinema-900 px-3">Hoặc tiếp tục với</span></div>
          </div>

          <div class="flex justify-center w-full min-h-[44px]">
            <div id="google-btn-register" class="w-full flex justify-center"></div>
          </div>
        </form>

        <!-- Chuyển sang trang Đăng nhập -->
        <div class="mt-6 pt-5 border-t border-gray-800 text-center text-xs">
          <p class="text-gray-400">
            Đã có tài khoản thành viên?
            <router-link
              to="/login"
              class="ml-1 text-cinema-gold font-bold hover:underline"
            >
              Đăng nhập ngay
            </router-link>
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

const showPassword = ref(false)
const showConfirmPassword = ref(false)

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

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
  fax_number: ''
})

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
    errorMessage.value = err.response?.data?.message || 'Lỗi đăng ký qua Google'
  } finally {
    loading.value = false
  }
}

const renderGoogleButton = () => {
  const btnContainer = document.getElementById('google-btn-register')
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
      text: 'signup_with',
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

const handleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/
  if (!emailRegex.test(form.email.trim())) {
    errorMessage.value = 'Địa chỉ email không đúng định dạng (Ví dụ: tenban@gmail.com)'
    loading.value = false
    return
  }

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
        router.push('/login')
      }
      loading.value = false
    }, 1000)
  } else {
    errorMessage.value = res.error
    loading.value = false
  }
}
</script>