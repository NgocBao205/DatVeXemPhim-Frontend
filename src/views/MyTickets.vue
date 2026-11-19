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
      <span class="text-xs text-gray-400">Tổng cộng: {{ tickets.length }} vé</span>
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
        class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden p-5 flex flex-col sm:flex-row items-center justify-between gap-6 hover:border-cinema-gold/40 transition-all shadow-xl"
      >
        <!-- Movie & Seat Info -->
        <div class="flex items-center gap-4 w-full sm:w-auto">
          <img 
            :src="t.poster_url || 'https://via.placeholder.com/100x150?text=Movie'" 
            class="w-16 h-24 object-cover rounded-xl border border-gray-800 shrink-0 shadow-md"
          />
          <div class="space-y-1">
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-cinema-crimson/20 text-cinema-crimson border border-cinema-crimson/30">
              {{ t.status }}
            </span>
            <h3 class="text-base font-bold text-white line-clamp-1">{{ t.movie_title }}</h3>
            <div class="text-xs text-gray-400">
              Phòng: <span class="text-cinema-gold font-semibold">{{ t.room_name }}</span> • Ghế: <span class="text-white font-bold">{{ t.row_letter || 'A' }}{{ t.seat_number || '1' }}</span>
            </div>
            <div class="text-xs text-gray-500">
              Giờ chiếu: <span class="text-gray-300 font-medium">{{ formatDateTime(t.start_time) }}</span>
            </div>
          </div>
        </div>

        <!-- Payment & QR Code Simulation -->
        <div class="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 border-gray-800 pt-3 sm:pt-0">
          <div class="text-left sm:text-right">
            <div class="text-xs text-gray-400">Số tiền thanh toán:</div>
            <div class="text-base font-black text-cinema-gold">{{ formatPrice(t.total_price) }}</div>
            <div class="text-[10px] text-gray-500 mt-0.5">PT: {{ t.payment_method }}</div>
          </div>

          <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cinema-950 border border-gray-800 text-[11px] text-gray-300 font-mono mt-2">
            <QrCode class="w-4 h-4 text-cinema-crimson" />
            <span>Mã: CINE-{{ t.id }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-16 bg-cinema-900/40 rounded-2xl border border-gray-800">
      <Ticket class="w-12 h-12 text-gray-600 mx-auto mb-3" />
      <h3 class="text-base font-bold text-gray-300">Bạn chưa có vé xem phim nào</h3>
      <p class="text-xs text-gray-500 mt-1 mb-6">Hãy chọn bộ phim yêu thích và trải nghiệm ngay</p>
      <router-link
        to="/"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-cinema-crimson hover:bg-cinema-crimsonHover transition-all shadow-md shadow-cinema-crimson/25"
      >
        Khám Phá Phim Ngay
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { Ticket, QrCode } from 'lucide-vue-next'

const tickets = ref([])
const loading = ref(true)

const formatPrice = (val) => Number(val).toLocaleString('vi-VN') + ' đ'
const formatDateTime = (date) => dayjs(date).format('HH:mm - DD/MM/YYYY')

onMounted(async () => {
  try {
    const res = await api.get('/tickets/my-tickets')
    tickets.value = res.data
  } catch (err) {
    console.error('Lỗi lấy danh sách vé:', err)
  } finally {
    loading.value = false
  }
})
</script>
