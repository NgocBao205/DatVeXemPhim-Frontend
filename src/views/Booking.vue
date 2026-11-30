<template>
  <div class="max-w-6xl mx-auto py-8 px-4 space-y-10">
    <!-- Header with Showtime Info Summary -->
    <div class="bg-cinema-900/80 border border-gray-800 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl backdrop-blur-md">
      <div class="flex items-center gap-4">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold flex items-center justify-center text-white shrink-0 shadow-lg shadow-cinema-crimson/25">
          <Film class="w-7 h-7" />
        </div>
        <div>
          <span class="text-xs uppercase tracking-wider text-cinema-gold font-bold">Suất Chiếu Đang Chọn</span>
          <h1 class="text-2xl font-black text-white">
            {{ showtimeDetails?.movie_title || 'Đang tải thông tin phim...' }}
          </h1>
          <p class="text-xs text-gray-400 mt-1 flex items-center gap-2">
            <span class="text-cinema-gold font-semibold">{{ showtimeDetails?.room_name || 'Phòng chiếu' }}</span>
            <span>•</span>
            <span>{{ formatTime(showtimeDetails?.start_time) }} ({{ formatDate(showtimeDetails?.start_time) }})</span>
            <span>•</span>
            <span class="font-mono text-gray-300">Giá gốc: {{ formatVND(basePrice) }}</span>
          </p>
        </div>
      </div>

      <!-- Countdown Timer khi đã khóa ghế -->
      <div v-if="isLockedPhase" class="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-cinema-950 border border-amber-500/40 text-amber-400 text-xs font-bold shadow-lg animate-pulse">
        <Timer class="w-4 h-4 text-cinema-gold animate-spin" />
        <span>Thời gian giữ ghế: <b class="font-mono text-sm">{{ timerFormatted }}</b></span>
      </div>
      <div v-else class="text-xs text-gray-400 text-right">
        <span>Chọn các ghế mong muốn trên sơ đồ rồi bấm</span><br />
        <b class="text-cinema-gold uppercase font-bold">"Xác Nhận Giữ Ghế"</b>
      </div>
    </div>

    <!-- Seat Legend (3 Loại Ghế Thực Tế Từ DB) -->
    <div class="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold p-4 rounded-2xl bg-cinema-900/40 border border-gray-800">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-gray-800 border border-gray-700"></div>
        <span class="text-gray-300">Ghế thường (Standard)</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/50"></div>
        <span class="text-amber-400">Ghế VIP (+15.000đ)</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-pink-500/20 border border-pink-500/50"></div>
        <span class="text-pink-400">Ghế Đôi Couple (+30.000đ)</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-emerald-600 border border-emerald-500 shadow-md shadow-emerald-600/30"></div>
        <span class="text-emerald-400 font-bold">Đang chọn</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-lg bg-cinema-crimson/25 border border-cinema-crimson/50 text-cinema-crimson flex items-center justify-center font-bold text-xs">
          ✕
        </div>
        <span class="text-gray-400">Đã bán / Khóa</span>
      </div>
    </div>

    <!-- Cinema Curved Screen Visual -->
    <div class="space-y-3 max-w-4xl mx-auto text-center">
      <div class="relative h-12 w-full overflow-hidden">
        <div class="absolute inset-x-8 top-0 h-20 rounded-[100%] border-t-4 border-cinema-gold bg-gradient-to-b from-cinema-gold/25 to-transparent shadow-[0_-15px_30px_rgba(245,158,11,0.3)]"></div>
      </div>
      <span class="text-[11px] uppercase tracking-widest text-gray-500 font-bold">MÀN HÌNH CHÍNH (SCREEN)</span>
    </div>

    <!-- DYNAMIC SEAT MAP (LOAD TRỰC TIẾP TỪ BẢNG SEATS TRONG DATABASE) -->
    <div v-if="loadingSeats" class="p-12 text-center text-gray-400 text-sm">
      <Loader2 class="w-8 h-8 animate-spin mx-auto text-cinema-gold mb-2" />
      Đang tải cấu hình sơ đồ ghế phòng chiếu từ hệ thống...
    </div>

    <div v-else class="bg-cinema-900/60 border border-gray-800 rounded-3xl p-6 sm:p-10 shadow-2xl max-w-4xl mx-auto overflow-x-auto">
      <div class="min-w-[650px] space-y-3">
        <!-- Duyệt qua từng hàng ghế thực tế trong Database -->
        <div 
          v-for="rowKey in sortedRowKeys" 
          :key="'row-' + rowKey"
          class="flex items-center justify-center gap-3"
        >
          <!-- Nhãn hàng bên trái -->
          <span class="w-6 text-center text-xs font-black text-gray-400 font-mono">{{ rowKey }}</span>

          <!-- Danh sách các ghế trong hàng -->
          <div class="flex gap-2">
            <button
              v-for="seat in groupedSeats[rowKey]"
              :key="seat.id"
              @click="handleSeatClick(seat)"
              :disabled="isSeatBookedOrLocked(seat.id) || isLockedPhase"
              :class="getSeatClasses(seat)"
              :title="`Ghế ${seat.row_letter}${seat.seat_number} (${seat.type}) - ${formatVND(getSeatPrice(seat))}`"
              class="rounded-lg text-xs font-bold transition-all duration-150 flex items-center justify-center relative active:scale-90"
              :style="{
                width: seat.type === 'Couple' ? '4.5rem' : '2.25rem',
                height: '2.25rem'
              }"
            >
              <span v-if="isSeatBookedOrLocked(seat.id)" class="text-cinema-crimson font-black text-xs">✕</span>
              <span v-else>{{ seat.seat_number }}</span>
            </button>
          </div>

          <!-- Nhãn hàng bên phải -->
          <span class="w-6 text-center text-xs font-black text-gray-400 font-mono">{{ rowKey }}</span>
        </div>
      </div>
    </div>

    <!-- THANH BOTTOM TỔNG HỢP VÉ & XÁC NHẬN GIỮ GHẾ -->
    <div 
      v-if="selectedSeats.length > 0 && !isLockedPhase"
      class="sticky bottom-6 z-30 max-w-3xl mx-auto bg-cinema-900/95 backdrop-blur-xl border border-gray-700/80 rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <!-- Tùy chọn dùng điểm tích lũy CINEVIE Rewards -->
      <div v-if="authStore.isAuthenticated && availablePoints > 0" class="flex items-center justify-between gap-3 p-3 rounded-xl bg-cinema-950/80 border border-amber-500/20 text-xs">
        <label class="flex items-center gap-2.5 cursor-pointer select-none">
          <input 
            type="checkbox" 
            v-model="usePoints"
            class="w-4 h-4 rounded accent-cinema-gold cursor-pointer"
          />
          <div>
            <span class="font-bold text-cinema-gold">Dùng điểm tích lũy CINEVIE Rewards</span>
            <span class="text-gray-400 block text-[11px]">
              Hiện có: <b class="text-white font-mono">{{ availablePoints.toLocaleString('vi-VN') }}</b> điểm • Tối đa 30% hóa đơn (-{{ formatVND(maxUsablePoints) }})
            </span>
          </div>
        </label>
        <span v-if="usePoints" class="font-mono font-bold text-emerald-400 shrink-0">
          -{{ formatVND(maxUsablePoints) }}
        </span>
      </div>

      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-gray-400 font-medium">Ghế đã chọn:</span>
            <span class="text-sm font-black text-cinema-gold tracking-wider">
              {{ selectedSeatNames.join(', ') }}
            </span>
            <span class="text-xs text-gray-400 font-mono">({{ selectedSeats.length }} ghế)</span>
          </div>
          <div class="text-lg font-black text-white mt-0.5 flex items-center gap-2">
            <span>Thanh toán: <span class="text-cinema-crimson">{{ formatVND(finalPrice) }}</span></span>
            <span v-if="usePoints && maxUsablePoints > 0" class="text-xs text-gray-500 line-through font-normal">
              {{ formatVND(totalPrice) }}
            </span>
          </div>
        </div>

        <button
          @click="confirmAndLockSeats"
          :disabled="actionLoading"
          class="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25 flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
        >
          <Loader2 v-if="actionLoading" class="w-4 h-4 animate-spin" />
          <Lock v-else class="w-4 h-4" />
          <span>{{ actionLoading ? 'Đang khóa ghế...' : 'Xác Nhận Giữ Ghế & Thanh Toán' }}</span>
        </button>
      </div>
    </div>

    <!-- POPUP MODAL THANH TOÁN VIETQR CHUẨN NAPAS 247 -->
    <div 
      v-if="showPaymentModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cinema-950/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="bg-cinema-900 border border-gray-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
        <!-- Close button -->
        <button 
          @click="cancelPaymentAndUnlock"
          class="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
        >
          <X class="w-5 h-5" />
        </button>

        <!-- Header Modal -->
        <div class="border-b border-gray-800 pb-4">
          <span class="text-[10px] font-bold uppercase tracking-widest text-cinema-gold">Cổng Thanh Toán Điện Tử</span>
          <h3 class="text-xl font-black text-white flex items-center gap-2 mt-0.5">
            <QrCode class="w-5 h-5 text-cinema-crimson" />
            Thanh Toán Vé Xem Phim Qua VietQR
          </h3>
          <p class="text-xs text-gray-400 mt-1">
            Quét mã QR từ bất kỳ App Ngân Hàng hoặc Ví Điện Tử nào để hoàn tất thanh toán.
          </p>
        </div>

        <!-- Timer Notice -->
        <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs text-amber-300">
          <div class="flex items-center gap-2">
            <Clock class="w-4 h-4 text-cinema-gold" />
            <span>Thời gian giữ ghế còn lại:</span>
          </div>
          <span class="font-mono font-bold text-sm text-cinema-gold">{{ timerFormatted }}</span>
        </div>

        <!-- VietQR Box & Bank Details -->
        <div class="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-cinema-950 border border-gray-800">
          <!-- Dynamic QR Image -->
          <div class="w-44 h-44 rounded-xl bg-white p-2 shrink-0 flex items-center justify-center shadow-md">
            <img 
              v-if="paymentData?.qr_url" 
              :src="paymentData.qr_url" 
              alt="Mã VietQR" 
              class="w-full h-full object-contain"
            />
            <Loader2 v-else class="w-8 h-8 animate-spin text-gray-800" />
          </div>

          <!-- Transfer Info Details -->
          <div class="space-y-2 text-xs flex-grow w-full">
            <div>
              <span class="text-gray-500 text-[10px] uppercase font-bold block">Ngân hàng thụ hưởng</span>
              <span class="font-bold text-white">MBBank (Quân Đội)</span>
            </div>
            <div>
              <span class="text-gray-500 text-[10px] uppercase font-bold block">Số tài khoản</span>
              <span class="font-mono font-black text-cinema-gold text-sm">{{ paymentData?.bank_info?.account_no || '02923832663' }}</span>
            </div>
            <div>
              <span class="text-gray-500 text-[10px] uppercase font-bold block">Số tiền thanh toán</span>
              <span class="font-mono font-black text-cinema-crimson text-base">{{ formatVND(paymentData?.bank_info?.amount || totalPrice) }}</span>
            </div>
            <div>
              <span class="text-gray-500 text-[10px] uppercase font-bold block">Nội dung chuyển khoản</span>
              <span class="font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30 inline-block">
                {{ paymentData?.booking_code || 'CINEVIE' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Summary list of seats -->
        <div class="p-3.5 rounded-xl bg-cinema-950/70 border border-gray-800 text-xs space-y-1">
          <div class="flex justify-between text-gray-400">
            <span>Phim:</span>
            <b class="text-white">{{ showtimeDetails?.movie_title }}</b>
          </div>
          <div class="flex justify-between text-gray-400">
            <span>Phòng chiếu & Ghế:</span>
            <b class="text-cinema-gold">{{ showtimeDetails?.room_name }} ({{ selectedSeatNames.join(', ') }})</b>
          </div>
          <div v-if="paymentData?.points_used > 0" class="flex justify-between text-gray-400">
            <span>Giảm giá từ điểm thưởng:</span>
            <b class="text-amber-400">-{{ formatVND(paymentData.points_used) }}</b>
          </div>
          <div class="flex justify-between text-gray-400">
            <span>Điểm tích lũy nhận được (100đ = 1đ):</span>
            <b class="text-emerald-400">+{{ Math.floor((paymentData?.final_amount ?? finalPrice) / 100) }} Điểm CINEVIE Rewards</b>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="space-y-2 pt-2">
          <!-- Nút hoàn tất giao dịch mô phỏng Webhook tự động -->
          <button
            @click="handleSimulateSuccessfulPayment"
            :disabled="actionLoading"
            class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
          >
            <Loader2 v-if="actionLoading" class="w-4 h-4 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4" />
            <span>Tôi Đã Chuyển Khoản Thành Công (Xác Nhận Xuất Vé)</span>
          </button>

          <button
            @click="cancelPaymentAndUnlock"
            class="w-full py-2.5 rounded-xl font-semibold text-xs text-gray-400 hover:text-white hover:bg-cinema-950 transition-all text-center block"
          >
            Hủy và chọn lại ghế
          </button>
        </div>
      </div>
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
import { 
  Film, 
  Timer, 
  Clock, 
  Lock, 
  X, 
  QrCode, 
  CheckCircle2, 
  Loader2 
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showtimeId = route.params.id

// Data State
const showtimeDetails = ref(null)
const roomSeats = ref([])
const bookedSeatIds = ref([])
const lockedSeatIds = ref([])
const loadingSeats = ref(true)
const actionLoading = ref(false)

// User Selection State
const selectedSeats = ref([]) // Mảng các object Seat { id, row_letter, seat_number, type }
const isLockedPhase = ref(false) // Đã bấm xác nhận khóa ghế
const showPaymentModal = ref(false)
const paymentData = ref(null)
const usePoints = ref(false)

// Countdown Timer 5 phút
const remainingSeconds = ref(300)
let timerInterval = null

let socket

const formatTime = (d) => d ? dayjs(d).format('HH:mm') : ''
const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''
const formatVND = (v) => (v || 0).toLocaleString('vi-VN') + ' đ'

const timerFormatted = computed(() => {
  const m = Math.floor(remainingSeconds.value / 60).toString().padStart(2, '0')
  const s = (remainingSeconds.value % 60).toString().padStart(2, '0')
  return `${m}:${s}`
})

const basePrice = computed(() => Number(showtimeDetails.value?.base_price || 75000))

// Phân nhóm ghế theo hàng động (Group by row_letter)
const groupedSeats = computed(() => {
  const groups = {}
  roomSeats.value.forEach(s => {
    if (!groups[s.row_letter]) groups[s.row_letter] = []
    groups[s.row_letter].push(s)
  })
  // Sắp xếp số ghế trong từng hàng tăng dần
  Object.keys(groups).forEach(row => {
    groups[row].sort((a, b) => a.seat_number - b.seat_number)
  })
  return groups
})

const sortedRowKeys = computed(() => {
  return Object.keys(groupedSeats.value).sort()
})

const selectedSeatNames = computed(() => {
  return selectedSeats.value.map(s => `${s.row_letter}${s.seat_number}`)
})

const getSeatPrice = (seat) => {
  let p = basePrice.value
  if (seat.type === 'VIP') p += 15000
  else if (seat.type === 'Couple') p += 30000
  return p
}

const totalPrice = computed(() => {
  return selectedSeats.value.reduce((total, s) => total + getSeatPrice(s), 0)
})

const availablePoints = computed(() => Number(authStore.user?.loyalty_points || 0))
const maxUsablePoints = computed(() => Math.min(availablePoints.value, Math.floor(totalPrice.value * 0.3)))
const finalPrice = computed(() => usePoints.value ? Math.max(0, totalPrice.value - maxUsablePoints.value) : totalPrice.value)

// Kiểm tra ghế đã bán hoặc đang bị người khác khóa
const isSeatBookedOrLocked = (seatId) => {
  return bookedSeatIds.value.includes(seatId) || lockedSeatIds.value.includes(seatId)
}

// Click chọn/bỏ chọn ghế tạm thời (phía client)
const handleSeatClick = (seat) => {
  if (isSeatBookedOrLocked(seat.id) || isLockedPhase.value) return

  const idx = selectedSeats.value.findIndex(s => s.id === seat.id)
  if (idx > -1) {
    selectedSeats.value.splice(idx, 1)
  } else {
    if (selectedSeats.value.length >= 8) {
      alert('Mỗi lần đặt vé chỉ được chọn tối đa 8 ghế!')
      return
    }
    selectedSeats.value.push(seat)
  }
}

// Lấy style/class CSS động cho từng ghế
const getSeatClasses = (seat) => {
  if (isSeatBookedOrLocked(seat.id)) {
    return 'bg-cinema-crimson/20 border border-cinema-crimson/40 text-cinema-crimson/40 cursor-not-allowed'
  }
  const isSelected = selectedSeats.value.some(s => s.id === seat.id)
  if (isSelected) {
    return 'bg-emerald-600 border border-emerald-400 text-white shadow-lg shadow-emerald-600/40 scale-105'
  }
  if (seat.type === 'Couple') {
    return 'bg-pink-500/10 border border-pink-500/40 text-pink-300 hover:bg-pink-500/25 hover:border-pink-400'
  }
  if (seat.type === 'VIP') {
    return 'bg-amber-500/10 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 hover:border-amber-400'
  }
  return 'bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white'
}

// BƯỚC 2: Bấm Xác Nhận Giữ Ghế -> Gọi API lock toàn bộ ghế vào Redis
const confirmAndLockSeats = async () => {
  if (!authStore.isAuthenticated) {
    alert('Vui lòng đăng nhập trước khi tiến hành giữ ghế và thanh toán!')
    router.push('/login')
    return
  }

  if (selectedSeats.value.length === 0) return

  actionLoading.value = true
  try {
    const seatIds = selectedSeats.value.map(s => s.id)
    
    // 1. Gọi API giữ các ghế vào Redis (TTL 300s)
    await api.post('/tickets/lock-seat', {
      showtime_id: showtimeId,
      seat_ids: seatIds
    })

    // 2. Tạo thông tin thanh toán VietQR (kèm tùy chọn dùng điểm)
    const paymentRes = await api.post('/payment/create-url', {
      showtime_id: showtimeId,
      seat_ids: seatIds,
      payment_method: 'VietQR',
      use_points: usePoints.value
    })

    paymentData.value = paymentRes.data
    isLockedPhase.value = true
    showPaymentModal.value = true
    remainingSeconds.value = 300

    // Bắt đầu đếm ngược 5 phút
    startTimer()

  } catch (err) {
    alert(err.response?.data?.message || 'Không thể giữ ghế. Vui lòng chọn ghế khác!')
  } finally {
    actionLoading.value = false
  }
}

const startTimer = () => {
  if (timerInterval) clearInterval(timerInterval)
  timerInterval = setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value--
    } else {
      cancelPaymentAndUnlock()
      alert('Đã hết thời gian giữ ghế 5 phút! Các ghế đã được tự động giải phóng.')
    }
  }, 1000)
}

// Hủy thanh toán và nhả khóa ghế
const cancelPaymentAndUnlock = async () => {
  if (timerInterval) clearInterval(timerInterval)
  showPaymentModal.value = false
  isLockedPhase.value = false

  if (selectedSeats.value.length > 0) {
    try {
      const seatIds = selectedSeats.value.map(s => s.id)
      await api.post('/tickets/unlock-seat', {
        showtime_id: showtimeId,
        seat_ids: seatIds
      })
    } catch (e) {
      console.log('Lỗi unlock:', e)
    }
  }
}

// Xác nhận thanh toán thành công (Mô phỏng Webhook chốt vé vào DB)
const handleSimulateSuccessfulPayment = async () => {
  if (!paymentData.value?.mock_webhook_data) return
  actionLoading.value = true

  try {
    const res = await api.post('/payment/webhook', paymentData.value.mock_webhook_data)
    if (timerInterval) clearInterval(timerInterval)

    // Đồng bộ lại điểm tích lũy mới nhất vào authStore & localStorage
    if (res.data.new_loyalty_points !== null && res.data.new_loyalty_points !== undefined && authStore.user) {
      authStore.user.loyalty_points = res.data.new_loyalty_points
      localStorage.setItem('user', JSON.stringify(authStore.user))
    }

    alert(`🎉 ĐẶT VÉ VÀ THANH TOÁN THÀNH CÔNG!\n\nMã đơn vé: ${res.data.booking_code}\nGhế: ${selectedSeatNames.value.join(', ')}\nSố tiền: ${formatVND(paymentData.value.bank_info?.amount)}\nBạn nhận được: +${res.data.points_earned} Điểm tích lũy!`)

    router.push('/my-tickets')
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi xác nhận thanh toán!')
  } finally {
    actionLoading.value = false
  }
}

onMounted(async () => {
  try {
    // 1. Tải chi tiết suất chiếu (gồm room_name, base_price, seats thực tế và booked_seats từ DB)
    const res = await api.get(`/showtimes/${showtimeId}`)
    showtimeDetails.value = res.data
    roomSeats.value = res.data.seats || []
    bookedSeatIds.value = (res.data.booked_seats || []).map(Number)
  } catch (err) {
    console.error('Lỗi tải dữ liệu suất chiếu:', err)
  } finally {
    loadingSeats.value = false
  }

  // 2. Kết nối Socket.IO để nhận realtime trạng thái khóa ghế và bán ghế
  socket = io('http://localhost:5000')

  socket.on('connect', () => {
    socket.emit('join_showtime', showtimeId)
  })

  socket.on('seat_locked', (data) => {
    if (data.showtime_id == showtimeId) {
      const sId = Number(data.seat_id)
      if (!lockedSeatIds.value.includes(sId)) {
        lockedSeatIds.value.push(sId)
      }
    }
  })

  socket.on('seat_unlocked', (data) => {
    if (data.showtime_id == showtimeId) {
      const sId = Number(data.seat_id)
      lockedSeatIds.value = lockedSeatIds.value.filter(id => id !== sId)
    }
  })

  socket.on('seat_sold', (data) => {
    if (data.showtime_id == showtimeId) {
      const sId = Number(data.seat_id)
      if (!bookedSeatIds.value.includes(sId)) {
        bookedSeatIds.value.push(sId)
      }
      lockedSeatIds.value = lockedSeatIds.value.filter(id => id !== sId)
    }
  })
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
  if (socket) {
    socket.emit('leave_showtime', showtimeId)
    socket.disconnect()
  }
})
</script>
