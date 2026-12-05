<template>
  <div class="max-w-4xl mx-auto py-8 px-4 space-y-8">
    <div class="border-b border-gray-800 pb-4 flex items-center justify-between">
      <div>
        <span class="text-xs font-bold uppercase tracking-widest text-cinema-crimson">Lịch sử giao dịch</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Ticket class="w-6 h-6 text-cinema-gold" />
          Vé Của Tôi
        </h1>
      </div>
      <span class="text-xs text-gray-400 font-mono">Tổng cộng: {{ tickets.length }} vé</span>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 3" :key="i" class="h-32 bg-cinema-900 rounded-2xl animate-pulse"></div>
    </div>

    <!-- Ticket Cards List -->
    <div v-else-if="tickets.length > 0" class="space-y-4">
      <div 
        v-for="t in tickets" 
        :key="t.id"
        class="bg-cinema-900 border border-gray-800 rounded-3xl overflow-hidden p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-6 hover:border-cinema-gold/40 transition-all shadow-xl relative"
      >
        <!-- Movie & Seat Info -->
        <div class="flex items-center gap-4 w-full sm:w-auto">
          <img 
            :src="t.poster_url || 'https://via.placeholder.com/100x150?text=Movie'" 
            class="w-18 h-26 sm:w-20 sm:h-28 object-cover rounded-2xl border border-gray-800 shrink-0 shadow-md"
          />
          <div class="space-y-1.5">
            <span 
              class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block border"
              :class="{
                'bg-emerald-500/10 text-emerald-400 border-emerald-500/30': t.status === 'Đã thanh toán',
                'bg-blue-500/10 text-blue-400 border-blue-500/30': t.status === 'Đã xác nhận vào rạp',
                'bg-rose-500/10 text-rose-400 border-rose-500/30': t.status === 'Hủy'
              }"
            >
              {{ t.status }}
            </span>
            <h3 class="text-base sm:text-lg font-black text-white line-clamp-1">{{ t.movie_title }}</h3>
            <div class="text-xs text-gray-400">
              Phòng: <span class="text-cinema-gold font-bold">{{ t.room_name }}</span> • Ghế: <span class="text-white font-black font-mono text-sm">{{ t.row_letter || 'A' }}{{ t.seat_number || '1' }}</span>
              <span v-if="t.seat_type && t.seat_type !== 'Standard'" class="ml-1 text-[10px] text-amber-400 font-semibold">({{ t.seat_type }})</span>
            </div>
            <div class="text-xs text-gray-500">
              Giờ chiếu: <span class="text-gray-300 font-medium">{{ formatDateTime(t.start_time) }}</span>
            </div>
          </div>
        </div>

        <!-- Payment & Mã QR Soát Vé -->
        <div class="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 border-gray-800 pt-3 sm:pt-0 gap-3">
          <div class="text-left sm:text-right">
            <div class="text-[11px] text-gray-400">Giá vé thanh toán:</div>
            <div class="text-base font-black text-cinema-gold font-mono">{{ formatPrice(t.total_price) }}</div>
            <div class="text-[10px] text-gray-500 mt-0.5">Phương thức: {{ t.payment_method }}</div>
          </div>

          <!-- Nút Bấm Mở Mã QR Soát Vé Vào Rạp -->
          <button
            @click="openQRModal(t)"
            class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cinema-950 hover:bg-gray-800 border border-cinema-gold/30 hover:border-cinema-gold text-xs text-white transition-all shadow-md active:scale-95 group"
            title="Bấm để hiển thị QR Soát Vé vào phòng chiếu"
          >
            <QrCode class="w-4 h-4 text-cinema-crimson group-hover:scale-110 transition-transform" />
            <div class="text-left">
              <span class="block text-[9px] text-gray-400 uppercase font-semibold">Mã vé (Soát vé)</span>
              <span class="font-mono font-bold text-cinema-gold">{{ t.booking_code || ('CINE-' + t.id) }}</span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-16 bg-cinema-900/40 rounded-3xl border border-gray-800 space-y-3">
      <Ticket class="w-12 h-12 text-gray-600 mx-auto" />
      <h3 class="text-base font-bold text-gray-300">Bạn chưa có vé xem phim nào</h3>
      <p class="text-xs text-gray-500">Hãy chọn bộ phim yêu thích và trải nghiệm rạp chiếu Cinevie ngay hôm nay</p>
      <router-link
        to="/"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 transition-all shadow-md shadow-cinema-crimson/25 mt-2"
      >
        Khám Phá Phim Ngay
      </router-link>
    </div>

    <!-- POPUP MODAL QR CODE SOÁT VÉ VÀO PHÒNG CHIẾU -->
    <div 
      v-if="selectedTicketForQR"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cinema-950/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="bg-cinema-900 border border-gray-800 rounded-3xl max-w-sm w-full p-6 space-y-6 shadow-2xl relative text-center">
        <!-- Close button -->
        <button 
          @click="selectedTicketForQR = null"
          class="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
        >
          <X class="w-5 h-5" />
        </button>

        <!-- Header -->
        <div class="space-y-1">
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cinema-crimson/15 text-cinema-crimson border border-cinema-crimson/30">
            CINEVIE E-Ticket Check-in
          </span>
          <h3 class="text-lg font-black text-white mt-1">{{ selectedTicketForQR.movie_title }}</h3>
          <p class="text-xs text-gray-400">
            Xuất trình mã này cho nhân viên tại cửa rạp để soát vé vào xem phim.
          </p>
        </div>

        <!-- Dynamic QR Image -->
        <div class="p-4 rounded-2xl bg-white mx-auto w-56 h-56 flex items-center justify-center shadow-xl">
          <img 
            :src="getTicketQRUrl(selectedTicketForQR)" 
            alt="Mã QR Soát Vé" 
            class="w-full h-full object-contain"
          />
        </div>

        <!-- Ticket Info Summary -->
        <div class="p-3.5 rounded-xl bg-cinema-950 border border-gray-800 text-xs space-y-1.5 text-left">
          <div class="flex justify-between">
            <span class="text-gray-400">Mã đặt vé:</span>
            <b class="text-cinema-gold font-mono tracking-wider">{{ selectedTicketForQR.booking_code || ('CINE-' + selectedTicketForQR.id) }}</b>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Phòng & Ghế:</span>
            <b class="text-white">{{ selectedTicketForQR.room_name }} - Ghế {{ selectedTicketForQR.row_letter }}{{ selectedTicketForQR.seat_number }}</b>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Thời gian chiếu:</span>
            <b class="text-gray-200">{{ formatDateTime(selectedTicketForQR.start_time) }}</b>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Trạng thái:</span>
            <b :class="selectedTicketForQR.status === 'Đã xác nhận vào rạp' ? 'text-blue-400' : 'text-emerald-400'">
              {{ selectedTicketForQR.status }}
            </b>
          </div>
        </div>

        <button 
          @click="selectedTicketForQR = null"
          class="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-cinema-800 hover:bg-cinema-700 transition-all border border-gray-700"
        >
          Đóng Lại
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { Ticket, QrCode, X } from 'lucide-vue-next'

const tickets = ref([])
const loading = ref(true)
const selectedTicketForQR = ref(null)

const formatPrice = (val) => Number(val).toLocaleString('vi-VN') + ' đ'
const formatDateTime = (date) => dayjs(date).format('HH:mm - DD/MM/YYYY')

const openQRModal = (ticket) => {
  selectedTicketForQR.value = ticket
}

const getTicketQRUrl = (t) => {
  const code = t.booking_code || `CINE-${t.id}`
  const qrBaseUrl = import.meta.env.VITE_QR_API_URL || 'https://api.qrserver.com/v1/create-qr-code/'
  return `${qrBaseUrl}?size=250x250&data=${encodeURIComponent(code)}`
}

onMounted(async () => {
  try {
    const res = await api.get('/tickets/my-tickets')
    tickets.value = res.data || []
  } catch (err) {
    console.error('Lỗi lấy danh sách vé:', err)
  } finally {
    loading.value = false
  }
})
</script>
