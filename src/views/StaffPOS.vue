<template>
  <div class="max-w-6xl mx-auto py-8 px-4 space-y-8">
    <div class="border-b border-gray-800 pb-4 flex items-center justify-between">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Bán Vé Nhanh Tại Quầy</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Store class="w-6 h-6 text-cinema-gold" />
          Màn Hình POS Nhân Viên
        </h1>
      </div>
      <div class="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold">
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        POS Mode • Cash Payment
      </div>
    </div>

    <!-- Quick Showtimes Selector -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-bold text-white flex items-center gap-2">
        <Clock class="w-4 h-4 text-cinema-gold" />
        Chọn Suất Chiếu Để Bán Vé
      </h3>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          v-for="st in showtimes"
          :key="st.id"
          @click="selectedShowtime = st"
          :class="selectedShowtime?.id === st.id ? 'border-cinema-gold bg-amber-500/10' : 'border-gray-800 bg-cinema-950/60'"
          class="p-3 rounded-xl border text-left transition-all hover:border-cinema-gold/60"
        >
          <div class="text-xs font-black text-white truncate">{{ st.movie_title }}</div>
          <div class="text-[11px] text-cinema-gold font-bold mt-1">{{ st.room_name }} • {{ formatTime(st.start_time) }}</div>
          <div class="text-[10px] text-gray-500">{{ formatDate(st.start_time) }}</div>
        </button>
      </div>
    </div>

    <!-- Seat Grid & Fast Cash Checkout -->
    <div v-if="selectedShowtime" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Seat Map Grid -->
      <div class="lg:col-span-2 bg-cinema-900 border border-gray-800 rounded-2xl p-6 space-y-6">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-white">Sơ đồ ghế: {{ selectedShowtime.room_name }}</h3>
          <div class="flex gap-4 text-xs font-semibold">
            <span class="flex items-center gap-1.5"><div class="w-3.5 h-3.5 rounded bg-gray-800"></div> Trống</span>
            <span class="flex items-center gap-1.5"><div class="w-3.5 h-3.5 rounded bg-emerald-600"></div> Chọn</span>
            <span class="flex items-center gap-1.5"><div class="w-3.5 h-3.5 rounded bg-cinema-crimson"></div> Đã bán</span>
          </div>
        </div>

        <div class="space-y-2.5 max-w-md mx-auto">
          <div v-for="row in rows" :key="row" class="flex items-center justify-center gap-2">
            <span class="w-4 text-xs font-bold text-gray-500 text-center">{{ row }}</span>
            <button
              v-for="col in 8"
              :key="col"
              @click="toggleSeat(`${row}${col}`)"
              :disabled="isSold(`${row}${col}`)"
              :class="getSeatClasses(`${row}${col}`)"
              class="w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center"
            >
              {{ col }}
            </button>
            <span class="w-4 text-xs font-bold text-gray-500 text-center">{{ row }}</span>
          </div>
        </div>
      </div>

      <!-- POS Cash Checkout Box -->
      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 space-y-5 flex flex-col justify-between">
        <div class="space-y-4">
          <h3 class="text-sm font-bold text-white border-b border-gray-800 pb-3 flex items-center gap-2">
            <Coins class="w-4 h-4 text-cinema-gold" />
            Thu Tiền Mặt & Xuất Vé
          </h3>

          <div class="space-y-2 text-xs">
            <div class="flex justify-between text-gray-400">
              <span>Phim:</span>
              <span class="text-white font-bold truncate max-w-[150px]">{{ selectedShowtime.movie_title }}</span>
            </div>
            <div class="flex justify-between text-gray-400">
              <span>Ghế chọn:</span>
              <span class="text-cinema-gold font-bold">{{ selectedSeats.join(', ') || 'Chưa chọn' }}</span>
            </div>
            <div class="flex justify-between text-gray-400">
              <span>Số lượng vé:</span>
              <span class="text-white font-bold">{{ selectedSeats.length }}</span>
            </div>
            <div class="border-t border-gray-800 pt-2 flex justify-between text-sm font-black text-white">
              <span>Tổng tiền mặt:</span>
              <span class="text-cinema-crimson">{{ formatPrice(selectedSeats.length * selectedShowtime.base_price) }}</span>
            </div>
          </div>
        </div>

        <button
          @click="handleStaffCheckout"
          :disabled="selectedSeats.length === 0 || processing"
          class="w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-cinema-950 bg-gradient-to-r from-cinema-gold to-amber-300 hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-gold/25 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Printer class="w-4 h-4" />
          <span>{{ processing ? 'Đang xuất vé...' : 'Xác Nhận Thu Tiền & In Vé' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { Store, Clock, Coins, Printer } from 'lucide-vue-next'

const rows = ['A', 'B', 'C', 'D', 'E']
const showtimes = ref([])
const selectedShowtime = ref(null)
const selectedSeats = ref([])
const soldSeats = ref(['A1', 'A2', 'C4', 'C5'])
const processing = ref(false)

const formatPrice = (val) => Number(val || 0).toLocaleString('vi-VN') + ' đ'
const formatTime = (date) => dayjs(date).format('HH:mm')
const formatDate = (date) => dayjs(date).format('DD/MM/YYYY')

const isSold = (seat) => soldSeats.value.includes(seat)

const toggleSeat = (seat) => {
  if (isSold(seat)) return
  const idx = selectedSeats.value.indexOf(seat)
  if (idx > -1) selectedSeats.value.splice(idx, 1)
  else selectedSeats.value.push(seat)
}

const getSeatClasses = (seat) => {
  if (isSold(seat)) return 'bg-cinema-crimson/30 text-cinema-crimson border border-cinema-crimson/40 cursor-not-allowed'
  if (selectedSeats.value.includes(seat)) return 'bg-emerald-600 border border-emerald-400 text-white shadow-md'
  return 'bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700'
}

const handleStaffCheckout = async () => {
  processing.value = true
  try {
    for (const seat of selectedSeats.value) {
      await api.post('/tickets/staff-sell', {
        showtime_id: selectedShowtime.value.id,
        seat_id: seat
      })
      soldSeats.value.push(seat)
    }
    alert(`Đã xuất ${selectedSeats.value.length} vé tại quầy thành công!`)
    selectedSeats.value = []
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi xuất vé tại quầy')
  } finally {
    processing.value = false
  }
}

onMounted(async () => {
  try {
    const res = await api.get('/showtimes')
    showtimes.value = res.data
    if (showtimes.value.length > 0) selectedShowtime.value = showtimes.value[0]
  } catch (err) {
    console.error('Lỗi tải suất chiếu POS:', err)
  }
})
</script>
