<template>
  <div class="max-w-5xl mx-auto space-y-12 py-4">
    <!-- Header -->
    <div class="text-center space-y-3">
      <span class="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-cinema-crimson/15 text-cinema-crimson border border-cinema-crimson/30">
        Trung Tâm Hỗ Trợ Khách Hàng
      </span>
      <h1 class="text-3xl sm:text-4xl font-black text-white">Liên Hệ Với CINEVIE</h1>
      <p class="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto">
        Đội ngũ chăm sóc khách hàng và Trợ lý AI CINEVIE luôn sẵn sàng lắng nghe và giải đáp mọi thắc mắc của bạn 24/7.
      </p>
    </div>

    <!-- Contact Info Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 space-y-3 text-xs shadow-lg">
        <div class="w-10 h-10 rounded-xl bg-cinema-crimson/10 text-cinema-crimson flex items-center justify-center font-bold">
          <MapPin class="w-5 h-5" />
        </div>
        <h3 class="font-bold text-white text-sm">Địa Chỉ Cụm Rạp</h3>
        <p class="text-gray-400 leading-relaxed">
          Khu II, Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ (Đại học Cần Thơ).
        </p>
      </div>

      <div class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 space-y-3 text-xs shadow-lg">
        <div class="w-10 h-10 rounded-xl bg-cinema-gold/10 text-cinema-gold flex items-center justify-center font-bold">
          <Phone class="w-5 h-5" />
        </div>
        <h3 class="font-bold text-white text-sm">Tổng Đài Hotline</h3>
        <p class="text-gray-400 leading-relaxed">
          Hotline CSKH: <b class="text-white font-mono">1900 6868</b><br />
          Hỗ trợ vé online: <b class="text-white font-mono">0292 3832 663</b>
        </p>
      </div>

      <div class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 space-y-3 text-xs shadow-lg">
        <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
          <Mail class="w-5 h-5" />
        </div>
        <h3 class="font-bold text-white text-sm">Hộp Thư Điện Tử</h3>
        <p class="text-gray-400 leading-relaxed">
          Email: <span class="text-white font-mono">support@cinevie.vn</span><br />
          Hợp tác phát hành: <span class="text-white font-mono">partner@cinevie.vn</span>
        </p>
      </div>
    </div>

    <!-- Contact Form & Direct Inquiries (Điền sẵn tên và email nếu đã đăng nhập) -->
    <div class="p-8 rounded-3xl bg-cinema-900 border border-gray-800 shadow-2xl space-y-6">
      <div class="border-b border-gray-800 pb-4">
        <h3 class="text-lg font-black text-white">Gửi Lời Nhắn Đến Ban Quản Trị Rạp</h3>
        <p class="text-xs text-gray-400 mt-1">
          Ý kiến đóng góp của bạn giúp CINEVIE ngày càng hoàn thiện chất lượng dịch vụ rạp chiếu.
        </p>
      </div>

      <form @submit.prevent="handleSubmitMessage" class="space-y-4 text-xs">
        <!-- Thông báo kết quả gửi mail -->
        <div 
          v-if="notification" 
          :class="notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'"
          class="p-4 rounded-xl border flex items-start gap-3"
        >
          <component :is="notification.type === 'success' ? CheckCircle2 : AlertCircle" class="w-5 h-5 shrink-0 mt-0.5" />
          <p class="leading-relaxed">{{ notification.text }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1.5">Họ và Tên</label>
            <input 
              v-model="contactForm.name"
              type="text" 
              required
              placeholder="Nguyễn Văn A"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            />
          </div>
          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1.5">Email Liên Hệ</label>
            <input 
              v-model="contactForm.email"
              type="email" 
              required
              placeholder="tenban@gmail.com"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            />
          </div>
        </div>

        <div>
          <label class="block font-bold uppercase text-gray-300 mb-1.5">Chủ Đề Cần Hỗ Trợ</label>
          <select 
            v-model="contactForm.topic"
            class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
          >
            <option value="Hỗ trợ tra cứu vé đã thanh toán">Hỗ trợ tra cứu vé đã thanh toán</option>
            <option value="Phản ánh chất lượng phòng chiếu & dịch vụ">Phản ánh chất lượng phòng chiếu & dịch vụ</option>
            <option value="Đăng ký tài khoản & Điểm tích lũy">Đăng ký tài khoản & Điểm tích lũy</option>
            <option value="Khác">Góp ý khác</option>
          </select>
        </div>

        <div>
          <label class="block font-bold uppercase text-gray-300 mb-1.5">Nội Dung Chi Tiết</label>
          <textarea 
            v-model="contactForm.message"
            rows="4"
            required
            placeholder="Mô tả cụ thể vấn đề hoặc ý kiến đóng góp của bạn..."
            class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
          ></textarea>
        </div>

        <button 
          type="submit"
          :disabled="sending"
          class="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-crimson/25 flex items-center gap-2"
        >
          <Send class="w-3.5 h-3.5" />
          <span>{{ sending ? 'Đang gửi tin nhắn...' : 'Gửi Tin Nhắn Phản Hồi' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { MapPin, Phone, Mail, Send, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import api from '../services/api'

const authStore = useAuthStore()
const sending = ref(false)
const notification = ref(null)

const contactForm = reactive({
  name: '',
  email: '',
  topic: 'Hỗ trợ tra cứu vé đã thanh toán',
  message: ''
})

onMounted(() => {
  // Điền sẵn tên và email từ tài khoản người dùng đăng nhập hiện tại
  if (authStore.user) {
    contactForm.name = authStore.user.full_name || ''
    contactForm.email = authStore.user.email || ''
  }
})

const handleSubmitMessage = async () => {
  sending.value = true
  notification.value = null
  try {
    const res = await api.post('/auth/contact', {
      name: contactForm.name,
      email: contactForm.email,
      topic: contactForm.topic,
      message: contactForm.message
    })
    notification.value = {
      type: 'success',
      text: res.data?.message || 'Lời nhắn của bạn đã được gửi trực tiếp đến cinemavnam@gmail.com thành công!'
    }
    contactForm.message = ''
  } catch (error) {
    console.error('Contact submit error:', error)
    notification.value = {
      type: 'error',
      text: error.response?.data?.message || 'Không thể gửi email lúc này. Vui lòng thử lại sau.'
    }
  } finally {
    sending.value = false
  }
}
</script>
