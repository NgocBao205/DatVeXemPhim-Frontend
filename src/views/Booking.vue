<template>
  <div class="max-w-5xl mx-auto py-8 px-4 space-y-10">
    <!-- Header with Showtime Info Summary -->
    <div class="bg-cinema-900/80 border border-gray-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold flex items-center justify-center text-white shrink-0">
          <Film class="w-6 h-6" />
        </div>
        <div>
          <span class="text-xs uppercase tracking-wider text-cinema-gold font-bold">Suất Chiếu Đang Chọn</span>
          <h2 class="text-xl font-black text-white">
            {{ showtimeDetails?.movie_title || 'Đang tải thông tin phim...' }}
          </h2>
          <p class="text-xs text-gray-400 mt-0.5">
            {{ showtimeDetails?.room_name || 'Phòng chiếu' }} • {{ formatTime(showtimeDetails?.start_time) }} ({{ formatDate(showtimeDetails?.start_time) }})
          </p>
        </div>
      </div>

      <!-- Quick Countdown Timer 5:00 -->
      <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-cinema-950 border border-amber-500/30 text-amber-400 text-xs font-bold">
        <Timer class="w-4 h-4 animate-spin" />
        <span>Thời gian giữ ghế: {{ timerFormatted }}</span>
      </div>
    </div>

    <!-- Seat Legend -->
    <div class="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-gray-800 border border-gray-700"></div>
        <span class="text-gray-300">Ghế trống</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-emerald-600 border border-emerald-500 shadow-md shadow-emerald-600/30"></div>
        <span class="text-gray-300">Đang chọn</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-cinema-crimson/30 border border-cinema-crimson/50 text-cinema-crimson flex items-center justify-center">
          ✕
        </div>
        <span class="text-gray-300">Đã bán / Khóa</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/50"></div>
        <span class="text-amber-400">VIP (+15.000đ)</span>
      </div>
    </div>

    <!-- Cinema Curved Screen Visual -->
    <div class="space-y-3 max-w-2xl mx-auto text-center">
      <div class="relative h-10 w-full overflow-hidden">
        <div class="absolute inset-x-8 top-0 h-16 rounded-[100%] border-t-4 border-cinema-gold/60 bg-gradient-to-b from-cinema-gold/20 to-transparent shadow-[0_-15px_30px_rgba(245,158,11,0.25)]"></div>
      </div>
      <span class="text-[11px] uppercase tracking-widest text-gray-500 font-bold">MÀN HÌNH CHÍNH</span>
    </div>

    <!-- Responsive Seat Grid -->
    <div class="bg-cinema-900/60 border border-gray-800 rounded-3xl p-6 sm:p-10 shadow-2xl max-w-2xl mx-auto overflow-x-auto">
      <div class="min-w-[420px] space-y-3">
        <div 
          v-for="row in rows" 
          :key="row" 
          class="flex items-center justify-center gap-3"
        >
          <!-- Row Letter -->
          <span class="w-6 text-center text-xs font-bold text-gray-500">{{ row }}</span>

          <!-- Seats in Row -->
          <div class="flex gap-2">
            <button
              v-for="col in 8"
              :key="col"
              @click="toggleSeat(`${row}${col}`)"
              :disabled="isBooked(`${row}${col}`)"
              :class="getSeatClasses(`${row}${col}`, row)"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-xs font-bold transition-all duration-150 flex items-center justify-center relative active:scale-90"
            >
              {{ col }}
            </button>
          </div>

          <span class="w-6 text-center text-xs font-bold text-gray-500">{{ row }}</span>
        </div>
      </div>
    </div>

    <!-- Sticky Checkout Bar -->
    <div 
      v-if="selectedSeats.length > 0"
      class="sticky bottom-6 z-30 max-w-2xl mx-auto bg-cinema-900/95 backdrop-blur-xl border border-gray-700/80 rounded-2xl p-5 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-400 font-medium">Ghế đã chọn:</span>
          <span class="text-sm font-black text-cinema-gold tracking-wider">
            {{ selectedSeats.join(', ') }}
          </span>
          <span class="text-xs text-gray-400">({{ selectedSeats.length }} vé)</span>
        </div>
        <div class="text-lg font-black text-white mt-0.5">
          Tổng tiền: <span class="text-cinema-crimson">{{ totalPriceFormatted }}</span>
        </div>
      </div>

      <button
        @click="proceedToPayment"
        :disabled="paymentLoading"
        class="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25 flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
      >
        <CreditCard class="w-4 h-4" />
        <span>{{ paymentLoading ? 'Đang kích hoạt HMAC...' : 'Xác Nhận & Thanh Toán' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { io } from 'socket.io-client'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import dayjs from 'dayjs'
import { Film, Timer, CreditCard } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showtimeId = route.params.id
const rows = ['A', 'B', 'C', 'D', 'E']

const showtimeDetails = ref(null)
const selectedSeats = ref([])
const bookedSeats = ref([])
const paymentLoading = ref(false)

// 5-minute countdown timer
const remainingSeconds = ref(300)
let timerInterval = null

const timerFormatted = computed(() => {
  const m = Math.floor(remainingSeconds.value / 60).toString().padStart(2, '0')
  const s = (remainingSeconds.value % 60).toString().padStart(2, '0')
  return `${m}:${s}`
})

const formatTime = (d) => d ? dayjs(d).format('HH:mm') : ''
const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''

let socket

onMounted(async () => {
  // Load real showtime details and booked seats from DB
  try {
    const res = await api.get(`/showtimes/${showtimeId}`)
    showtimeDetails.value = res.data
    bookedSeats.value = res.data.booked_seats || []
  } catch (err) {
    console.error('Lỗi lấy thông tin suất chiếu:', err)
  }

  // Connect to Socket.IO and join specific showtime room
  socket = io('http://localhost:5000')
  socket.emit('join_showtime', showtimeId)

  socket.on('seat_locked', (data) => {
    const sId = typeof data === 'object' ? data.seat_id : data
    if (sId && !bookedSeats.value.includes(sId)) {
      bookedSeats.value.push(sId)
    }
  })

  socket.on('seat_unlocked', (data) => {
    const sId = typeof data === 'object' ? data.seat_id : data
    const idx = bookedSeats.value.indexOf(sId)
    if (idx > -1) bookedSeats.value.splice(idx, 1)
  })

  socket.on('seat_sold', (data) => {
    const sId = typeof data === 'object' ? data.seat_id : data
    if (sId && !bookedSeats.value.includes(sId)) {
      bookedSeats.value.push(sId)
    }
  })

  // Start 5-minute timer
  timerInterval = setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value--
    } else {
      clearInterval(timerInterval)
      alert('Đã hết thời gian giữ ghế 5 phút! Ghế của bạn đã được giải phóng.')
      selectedSeats.value = []
    }
  }, 1000)
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
  if (socket) {
    socket.emit('leave_showtime', showtimeId)
    socket.disconnect()
  }
})

const isBooked = (seatId) => bookedSeats.value.includes(seatId)

const toggleSeat = async (seatId) => {
  if (isBooked(seatId)) return

  const idx = selectedSeats.value.indexOf(seatId)
  if (idx > -1) {
    selectedSeats.value.splice(idx, 1)
    // Release lock via API
    try {
      await api.post('/tickets/unlock-seat', {
        showtime_id: showtimeId,
        seat_id: seatId
      })
    } catch (e) {
      console.log('Unlock seat error', e)
    }
  } else {
    if (selectedSeats.value.length >= 6) {
      alert('Mỗi giao dịch chỉ được chọn tối đa 6 ghế!')
      return
    }

    // Call Redis Lock NX API
    try {
      await api.post('/tickets/lock-seat', {
        showtime_id: showtimeId,
        seat_id: seatId
      })
      selectedSeats.value.push(seatId)
    } catch (err) {
      alert(err.response?.data?.message || 'Ghế vừa có người giữ rồi!')
    }
  }
}

const getSeatClasses = (seatId, row) => {
  if (isBooked(seatId)) {
    return 'bg-cinema-crimson/20 border border-cinema-crimson/40 text-cinema-crimson/50 cursor-not-allowed'
  }
  if (selectedSeats.value.includes(seatId)) {
    return 'bg-emerald-600 border border-emerald-400 text-white shadow-lg shadow-emerald-600/40 scale-105'
  }
  if (row === 'C' || row === 'D') {
    return 'bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 hover:border-amber-400'
  }
  return 'bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white'
}

const basePrice = computed(() => showtimeDetails.value?.base_price || 75000)

const totalPrice = computed(() => {
  return selectedSeats.value.reduce((total, seat) => {
    const row = seat.charAt(0)
    const isVIP = row === 'C' || row === 'D'
    return total + (isVIP ? basePrice.value + 15000 : basePrice.value)
  }, 0)
})

const totalPriceFormatted = computed(() => {
  return totalPrice.value.toLocaleString('vi-VN') + ' đ'
})

const proceedToPayment = async () => {
  if (!authStore.isAuthenticated) {
    alert('Vui lòng đăng nhập để tiến hành đặt vé!')
    router.push('/login')
    return
  }

  paymentLoading.value = true
  try {
    // 1. Tạo thanh toán VNPAY HMAC SHA-256
    const res = await api.post('/payment/create-url', {
      showtime_id: showtimeId,
      seat_id: selectedSeats.value[0],
      payment_method: 'VNPAY'
    })

    const mockData = res.data?.mock_webhook_data

    // 2. Tự động xác thực Webhook IPN an toàn để chốt vé vào DB
    if (mockData) {
      await api.post('/payment/webhook', mockData)
      alert(`🎉 ĐẶT VÉ VÀ THANH TOÁN THÀNH CÔNG!\n\nGhế: ${selectedSeats.value.join(', ')}\nSố tiền: ${totalPriceFormatted.value}\nPhương thức: VNPAY (Xác thực chữ ký số HMAC SHA-256 hợp lệ)`)
      router.push('/my-tickets')
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi thanh toán vé')
  } finally {
    paymentLoading.value = false
  }
}
</script>
