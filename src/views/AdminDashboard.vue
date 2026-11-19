<template>
  <div class="space-y-8">
    <!-- Top Stats Cards from REAL DB -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2">
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Tổng Doanh Thu Thực</span>
          <DollarSign class="w-4 h-4 text-emerald-400" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ formatPrice(stats.total_revenue) }}
        </div>
        <p class="text-[11px] text-emerald-400 font-medium">✓ Đồng bộ từ bảng Tickets</p>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2">
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Vé Đã Bán Thực Tế</span>
          <Ticket class="w-4 h-4 text-cinema-crimson" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ stats.total_tickets }}
        </div>
        <p class="text-[11px] text-gray-400 font-medium">Đã thanh toán & vào rạp</p>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2">
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Phim Đang Chiếu</span>
          <Film class="w-4 h-4 text-cinema-gold" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ stats.total_movies }}
        </div>
        <p class="text-[11px] text-cinema-gold font-medium">Trạng thái: Đang chiếu</p>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2">
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Tổng Người Dùng</span>
          <Users class="w-4 h-4 text-blue-400" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ stats.total_users }}
        </div>
        <p class="text-[11px] text-blue-400 font-medium">Toàn bộ tài khoản DB</p>
      </div>
    </div>

    <!-- Quick Navigation Hub -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <router-link
        to="/admin/movies"
        class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 hover:border-cinema-gold/60 transition-all flex items-center justify-between group shadow-xl"
      >
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-cinema-gold flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
            <Film class="w-6 h-6" />
          </div>
          <div>
            <h3 class="text-base font-bold text-white group-hover:text-cinema-gold transition-colors">
              Khu Vực Quản Lý Phim & TMDB
            </h3>
            <p class="text-xs text-gray-400 mt-0.5">Kéo phim TMDB, đổi trạng thái chiếu và xem chi tiết</p>
          </div>
        </div>
        <span class="text-gray-500 group-hover:text-white transition-colors">→</span>
      </router-link>

      <router-link
        to="/admin/showtimes"
        class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 hover:border-cinema-crimson/60 transition-all flex items-center justify-between group shadow-xl"
      >
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-red-500/10 text-cinema-crimson flex items-center justify-center font-bold group-hover:scale-110 transition-transform">
            <CalendarClock class="w-6 h-6" />
          </div>
          <div>
            <h3 class="text-base font-bold text-white group-hover:text-cinema-crimson transition-colors">
              Xếp Lịch & Suất Chiếu
            </h3>
            <p class="text-xs text-gray-400 mt-0.5">Tạo lịch chiếu hàng loạt với thuật toán chặn đụng giờ</p>
          </div>
        </div>
        <span class="text-gray-500 group-hover:text-white transition-colors">→</span>
      </router-link>
    </div>

    <!-- Recent System Status Banner -->
    <div class="bg-cinema-900/60 border border-gray-800 rounded-2xl p-6 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
        <div>
          <h4 class="text-sm font-bold text-white">Toàn Bộ Dịch Vụ Microservices Đang Trực Tuyến</h4>
          <p class="text-xs text-gray-400">PostgreSQL (Supabase) • Upstash Redis • Python AI (Groq SDK) • Socket.IO Server</p>
        </div>
      </div>
      <button 
        @click="loadStats"
        class="px-4 py-2 rounded-xl bg-gray-800 text-xs font-bold text-gray-200 hover:text-white hover:bg-gray-700 transition-all"
      >
        Làm mới số liệu
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { DollarSign, Ticket, Film, Users, CalendarClock } from 'lucide-vue-next'

const stats = ref({
  total_revenue: 0,
  total_tickets: 0,
  total_movies: 0,
  total_users: 0
})

const formatPrice = (val) => Number(val || 0).toLocaleString('vi-VN') + ' đ'

const loadStats = async () => {
  try {
    const res = await api.get('/admin/stats')
    stats.value = res.data
  } catch (err) {
    console.error('Lỗi tải thống kê thực:', err)
  }
}

onMounted(() => {
  loadStats()
})
</script>
