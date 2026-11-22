<template>
  <div class="space-y-8">
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-crimson">Giao Dịch Bán Vé</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Ticket class="w-6 h-6 text-cinema-gold" />
          Quản Lý Vé & Đơn Đặt Hàng
        </h1>
      </div>
      <div class="flex items-center gap-3">
        <input 
          v-model="searchKey" 
          type="text" 
          placeholder="Tìm theo mã vé, tên khách, phim..." 
          class="px-4 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold"
        />
        <button 
          @click="fetchTickets" 
          class="px-3 py-2 rounded-xl bg-cinema-800 text-xs font-bold text-gray-200 hover:text-white"
        >
          Làm mới
        </button>
      </div>
    </div>

    <!-- Tickets Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Mã Vé</th>
              <th class="py-3.5 px-4">Khách Hàng</th>
              <th class="py-3.5 px-4">Tên Phim</th>
              <th class="py-3.5 px-4">Phòng & Ghế</th>
              <th class="py-3.5 px-4">Giờ Chiếu</th>
              <th class="py-3.5 px-4">Tổng Tiền</th>
              <th class="py-3.5 px-4">Phương Thức</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60">
            <tr v-for="t in filteredTickets" :key="t.id" class="hover:bg-gray-800/30 transition-colors">
              <td class="py-3 px-4 font-mono font-bold text-cinema-gold">#CINE-{{ t.id }}</td>
              <td class="py-3 px-4">
                <div class="font-bold text-white">{{ t.customer_name }}</div>
                <div class="text-[10px] text-gray-500">{{ t.customer_email }}</div>
              </td>
              <td class="py-3 px-4 font-semibold text-gray-200 truncate max-w-[180px]">{{ t.movie_title }}</td>
              <td class="py-3 px-4">
                <span class="text-gray-300 font-medium">{{ t.room_name }}</span> • 
                <span class="text-cinema-crimson font-black">{{ t.seat_id }}</span>
              </td>
              <td class="py-3 px-4 text-gray-400">{{ formatDateTime(t.start_time) }}</td>
              <td class="py-3 px-4 font-black text-white">{{ formatPrice(t.total_price) }}</td>
              <td class="py-3 px-4 text-gray-300">{{ t.payment_method }}</td>
              <td class="py-3 px-4">
                <span 
                  :class="{
                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/30': t.status === 'Đã xác nhận vào rạp',
                    'bg-blue-500/10 text-blue-400 border-blue-500/30': t.status === 'Đã thanh toán',
                    'bg-red-500/10 text-red-400 border-red-500/30': t.status === 'Hủy'
                  }"
                  class="px-2.5 py-1 rounded text-[10px] font-bold uppercase border"
                >
                  {{ t.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { Ticket } from 'lucide-vue-next'

const tickets = ref([])
const searchKey = ref('')

const formatPrice = (v) => Number(v || 0).toLocaleString('vi-VN') + ' đ'
const formatDateTime = (d) => dayjs(d).format('HH:mm DD/MM/YYYY')

const fetchTickets = async () => {
  try {
    const res = await api.get('/admin/tickets')
    tickets.value = res.data
  } catch (err) {
    console.error('Lỗi lấy danh sách vé:', err)
  }
}

const filteredTickets = computed(() => {
  if (!searchKey.value) return tickets.value
  const q = searchKey.value.toLowerCase()
  return tickets.value.filter(t => 
    t.id.toString().includes(q) ||
    (t.customer_name && t.customer_name.toLowerCase().includes(q)) ||
    (t.movie_title && t.movie_title.toLowerCase().includes(q))
  )
})

onMounted(() => {
  fetchTickets()
})
</script>
