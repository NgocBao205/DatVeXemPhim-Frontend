<template>
  <div class="space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
      <div>
        <h2 class="text-xl font-black text-white">Tổng Quan Hoạt Động Rạp</h2>
        <p class="text-xs text-gray-400 mt-0.5">
          Theo dõi doanh số, lưu lượng vé, hiệu suất phòng chiếu và giám sát sức khỏe dịch vụ
        </p>
      </div>

      <div class="flex items-center gap-3">
        <div class="text-xs text-gray-400 font-mono bg-cinema-900 border border-gray-800 px-3 py-1.5 rounded-xl flex items-center gap-2">
          <Clock class="w-3.5 h-3.5 text-cinema-gold" />
          <span>{{ lastUpdated ? `Cập nhật lúc ${lastUpdated}` : 'Đang lấy dữ liệu...' }}</span>
        </div>

        <button 
          @click="loadAllData"
          :disabled="refreshing"
          class="px-4 py-1.5 rounded-xl bg-cinema-800 border border-gray-700 text-xs font-bold text-gray-200 hover:text-white hover:bg-gray-700 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <RotateCw class="w-3.5 h-3.5" :class="{ 'animate-spin text-cinema-gold': refreshing }" />
          <span>{{ refreshing ? 'Đang đồng bộ...' : 'Làm mới' }}</span>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div
        @click="showRevenueModal = true"
        class="bg-cinema-900 border border-gray-800 hover:border-emerald-500/50 rounded-2xl p-5 space-y-2 shadow-xl cursor-pointer transition-all group"
      >
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Tổng Doanh Thu</span>
          <DollarSign class="w-4 h-4 text-emerald-400" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ formatPrice(stats.total_revenue) }}
        </div>
        <div class="flex items-center justify-between">
          <p class="text-[11px] text-emerald-400 font-medium">Tổng doanh thu trong 30 ngày qua</p>
          <span class="text-[10px] text-gray-500 group-hover:text-emerald-400 transition-colors">Chi tiết →</span>
        </div>
      </div>

      <div
        @click="$router.push('/admin/tickets')"
        class="bg-cinema-900 border border-gray-800 hover:border-cinema-crimson/50 rounded-2xl p-5 space-y-2 shadow-xl cursor-pointer transition-all group"
      >
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Vé Đã Bán Ra</span>
          <Ticket class="w-4 h-4 text-cinema-crimson" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ stats.total_tickets }}
        </div>
        <div class="flex items-center justify-between">
          <p class="text-[11px] text-gray-400 font-medium">Số vé đã bán ra trong 30 ngày qua</p>
          <span class="text-[10px] text-gray-500 group-hover:text-cinema-crimson transition-colors">Xem vé →</span>
        </div>
      </div>

      <div
        @click="$router.push('/admin/movies')"
        class="bg-cinema-900 border border-gray-800 hover:border-cinema-gold/50 rounded-2xl p-5 space-y-2 shadow-xl cursor-pointer transition-all group"
      >
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Phim Đang Chiếu</span>
          <Film class="w-4 h-4 text-cinema-gold" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ stats.total_movies }}
        </div>
        <div class="flex items-center justify-between">
          <p class="text-[11px] text-cinema-gold font-medium">Các tựa phim đang mở bán vé</p>
          <span class="text-[10px] text-gray-500 group-hover:text-cinema-gold transition-colors">Quản lý →</span>
        </div>
      </div>

      <div
        @click="$router.push('/admin/users')"
        class="bg-cinema-900 border border-gray-800 hover:border-blue-400/50 rounded-2xl p-5 space-y-2 shadow-xl cursor-pointer transition-all group"
      >
        <div class="flex items-center justify-between text-gray-400">
          <span class="text-xs font-bold uppercase tracking-wider">Tài Khoản Thành Viên</span>
          <Users class="w-4 h-4 text-blue-400" />
        </div>
        <div class="text-2xl font-black text-white">
          {{ stats.total_users }}
        </div>
        <div class="flex items-center justify-between">
          <p class="text-[11px] text-blue-400 font-medium">Khách hàng & Quản trị viên</p>
          <span class="text-[10px] text-gray-500 group-hover:text-blue-400 transition-colors">Xem DS →</span>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp class="w-4 h-4 text-cinema-crimson" />
            Biến Động Doanh Thu & Lượng Vé ({{ selectedDays }} Ngày Gần Nhất)
          </h3>
          <div class="flex items-center gap-1.5">
            <button
              v-for="d in [7, 14, 30]"
              :key="d"
              @click="changeChartDays(d)"
              class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all"
              :class="selectedDays === d ? 'bg-cinema-crimson text-white' : 'bg-cinema-950 text-gray-400 hover:text-white border border-gray-800'"
            >
              {{ d }} ngày
            </button>
          </div>
        </div>
        <div class="h-64 flex items-center justify-center">
          <Bar v-if="barChartData" :data="barChartData" :options="barChartOptions" />
          <div v-else class="text-xs text-gray-500 animate-pulse">Đang nạp dữ liệu biểu đồ...</div>
        </div>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <PieChart class="w-4 h-4 text-cinema-gold" />
            Thị Phần Doanh Thu Theo Phim
          </h3>
          <button
            v-if="allMovieRevenue.length > 0"
            @click="showMovieRevenueModal = true"
            class="text-[11px] font-bold text-cinema-gold hover:underline"
          >
            Xem tất cả →
          </button>
        </div>

        <div v-if="hasMovieRevenue" class="h-56 flex items-center justify-center">
          <Doughnut :data="doughnutChartData" :options="doughnutOptions" />
        </div>

        <div v-else class="h-56 flex flex-col items-center justify-center text-center p-4 space-y-2">
          <div class="w-14 h-14 rounded-full bg-gray-800/80 border border-gray-700/60 flex items-center justify-center text-gray-500 shadow-inner">
            <PieChart class="w-7 h-7 stroke-[1.5]" />
          </div>
          <div class="text-xs font-bold text-gray-400">Chưa có phát sinh doanh thu</div>
          <p class="text-[11px] text-gray-500 max-w-[200px]">
            Biểu đồ thị phần sẽ tự động hiển thị ngay khi có đơn đặt vé thành công đầu tiên
          </p>
        </div>

        <div class="text-[11px] text-center text-gray-400 border-t border-gray-800/60 pt-2">
          Dựa trên 5 phim đang chiếu có doanh thu lớn nhất
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between border-b border-gray-800 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <Receipt class="w-4 h-4 text-emerald-400" />
              Giao Dịch Đặt Vé Mới Nhất
            </h3>
            <router-link to="/admin/tickets" class="text-xs text-cinema-gold hover:underline">
              Xem tất cả →
            </router-link>
          </div>

          <div v-if="recentTickets.length > 0" class="overflow-x-auto mt-2">
            <table class="w-full text-left text-xs">
              <thead class="text-gray-500 uppercase tracking-wider border-b border-gray-800">
                <tr>
                  <th class="py-2.5 px-3">Mã Vé</th>
                  <th class="py-2.5 px-3">Khách Hàng</th>
                  <th class="py-2.5 px-3">Phim</th>
                  <th class="py-2.5 px-3">Ghế</th>
                  <th class="py-2.5 px-3 text-right">Tổng Tiền</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-800/60">
                <tr v-for="t in recentTickets" :key="t.id" class="hover:bg-gray-800/30 transition-colors">
                  <td class="py-2.5 px-3 font-mono font-bold text-cinema-gold">#{{ t.id }}</td>
                  <td class="py-2.5 px-3 font-semibold text-white">{{ t.customer_name }}</td>
                  <td class="py-2.5 px-3 text-gray-300 truncate max-w-[130px]">{{ t.movie_title }}</td>
                  <td class="py-2.5 px-3 text-cinema-crimson font-bold">{{ t.seat_id }}</td>
                  <td class="py-2.5 px-3 text-right font-black text-white">{{ formatPrice(t.total_price) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="text-center py-12 text-xs text-gray-500 space-y-1">
            <Receipt class="w-8 h-8 text-gray-600 mx-auto mb-2 opacity-50" />
            <p>Chưa có giao dịch đặt vé nào gần đây.</p>
          </div>
        </div>

        <div class="text-[11px] text-gray-500 border-t border-gray-800/60 pt-2 text-right">
          Ghi nhận thời gian thực từ CSDL
        </div>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between border-b border-gray-800 pb-3">
            <h3 class="text-sm font-bold text-white flex items-center gap-2">
              <CalendarClock class="w-4 h-4 text-cinema-gold" />
              Suất Chiếu Đang & Sắp Diễn Ra
            </h3>
            <router-link to="/admin/showtimes" class="text-xs text-cinema-gold hover:underline">
              Quản lý suất →
            </router-link>
          </div>

          <div v-if="todayShowtimes.length > 0" class="space-y-3 mt-3">
            <div 
              v-for="st in todayShowtimes" 
              :key="st.id"
              class="p-3 rounded-xl bg-cinema-950/70 border border-gray-800 flex items-center justify-between gap-4"
            >
              <div class="space-y-1">
                <div class="text-xs font-black text-white truncate max-w-[190px]">{{ st.movie_title }}</div>
                <div class="text-[11px] text-gray-400">
                  {{ st.room_name }} • 
                  <span class="text-cinema-gold font-bold">
                    {{ formatDateTimeBadge(st.start_time) }}
                  </span>
                </div>
              </div>

              <!-- Occupancy bar -->
              <div class="text-right space-y-1 shrink-0 w-32">
                <div class="flex justify-between text-[11px]">
                  <span class="text-gray-400">Lấp đầy:</span>
                  <span class="font-bold text-white">{{ st.booked_seats }}/{{ st.capacity }}</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                  <div 
                    class="h-full bg-gradient-to-r from-cinema-gold to-cinema-crimson rounded-full"
                    :style="{ width: `${Math.min(100, Math.round((st.booked_seats / st.capacity) * 100))}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="text-center py-12 text-xs text-gray-500 space-y-1">
            <CalendarClock class="w-8 h-8 text-gray-600 mx-auto mb-2 opacity-50" />
            <p>Không có suất chiếu nào sắp diễn ra từ hôm nay.</p>
          </div>
        </div>

        <div class="text-[11px] text-gray-500 border-t border-gray-800/60 pt-2 text-right">
          Hiển thị 4 suất chiếu sắp diễn ra gần nhất
        </div>
      </div>
    </div>

    <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div class="flex items-center justify-between border-b border-gray-800 pb-3">
        <div class="flex items-center gap-2.5">
          <Activity class="w-4 h-4 text-emerald-400" />
          <h3 class="text-sm font-bold text-white">Giám Sát Sức Khỏe Dịch Vụ Hệ Thống - Live Health Check</h3>
        </div>
        <div class="flex items-center gap-2">
          <span 
            class="w-2.5 h-2.5 rounded-full"
            :class="healthData.overall === 'healthy' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'"
          ></span>
          <span class="text-xs font-bold" :class="healthData.overall === 'healthy' ? 'text-emerald-400' : 'text-amber-400'">
            {{ healthData.overall === 'healthy' ? 'Hệ thống vận hành ổn định' : 'Có dịch vụ cần lưu ý' }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- PostgreSQL -->
        <div class="p-3.5 rounded-xl bg-cinema-950/80 border border-gray-800 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-gray-200">PostgreSQL - Supabase</span>
            <span 
              class="w-2 h-2 rounded-full"
              :class="healthData.services?.database?.status === 'up' ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-red-500'"
            ></span>
          </div>
          <div class="text-[11px] text-gray-400 truncate">
            {{ healthData.services?.database?.message }}
          </div>
          <div v-if="healthData.services?.database?.latency_ms !== undefined" class="text-[10px] text-emerald-400 font-mono">
            Độ trễ ping: {{ healthData.services?.database?.latency_ms }} ms
          </div>
        </div>

        <!-- Redis -->
        <div class="p-3.5 rounded-xl bg-cinema-950/80 border border-gray-800 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-gray-200">Upstash Redis</span>
            <span 
              class="w-2 h-2 rounded-full"
              :class="healthData.services?.redis?.status === 'up' ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-red-500'"
            ></span>
          </div>
          <div class="text-[11px] text-gray-400 truncate">
            {{ healthData.services?.redis?.message }}
          </div>
          <div v-if="healthData.services?.redis?.latency_ms !== undefined" class="text-[10px] text-emerald-400 font-mono">
            Độ trễ ping: {{ healthData.services?.redis?.latency_ms }} ms
          </div>
        </div>

        <!-- Python AI -->
        <div class="p-3.5 rounded-xl bg-cinema-950/80 border border-gray-800 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-gray-200">Python AI - Groq</span>
            <span 
              class="w-2 h-2 rounded-full"
              :class="healthData.services?.ai_service?.status === 'up' ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-amber-400'"
            ></span>
          </div>
          <div class="text-[11px] text-gray-400 truncate">
            {{ healthData.services?.ai_service?.message }}
          </div>
          <div v-if="healthData.services?.ai_service?.latency_ms !== undefined" class="text-[10px] text-emerald-400 font-mono">
            Độ trễ ping: {{ healthData.services?.ai_service?.latency_ms }} ms
          </div>
        </div>

        <!-- Socket.IO -->
        <div class="p-3.5 rounded-xl bg-cinema-950/80 border border-gray-800 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-gray-200">Socket.IO Server</span>
            <span 
              class="w-2 h-2 rounded-full"
              :class="healthData.services?.socket_io?.status === 'up' ? 'bg-emerald-400 shadow-sm shadow-emerald-400' : 'bg-red-500'"
            ></span>
          </div>
          <div class="text-[11px] text-gray-400 truncate">
            {{ healthData.services?.socket_io?.message }}
          </div>
          <div class="text-[10px] text-blue-400 font-mono">
            Clients đang thao tác đặt vé: {{ healthData.services?.socket_io?.connected_clients || 0 }}
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Chi Tiết Doanh Thu 30 Ngày -->
    <div v-if="showRevenueModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div class="w-full max-w-md bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <DollarSign class="w-4 h-4 text-emerald-400" />
            Chi Tiết Doanh Thu (30 Ngày Qua)
          </h3>
          <button @click="showRevenueModal = false" class="text-gray-400 hover:text-white p-1">✕</button>
        </div>
        <div class="bg-cinema-950 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
          <span class="text-xs text-gray-400">Tổng doanh thu</span>
          <span class="text-lg font-black text-emerald-400">{{ formatPrice(stats.total_revenue) }}</span>
        </div>
        <div class="space-y-2 max-h-60 overflow-y-auto">
          <div class="text-xs font-bold uppercase tracking-wider text-gray-400">Theo phương thức thanh toán</div>
          <div
            v-for="item in paymentBreakdown"
            :key="item.payment_method"
            class="flex items-center justify-between bg-cinema-950/60 border border-gray-800/80 rounded-xl px-4 py-3 text-xs"
          >
            <div>
              <div class="font-bold text-white">{{ item.payment_method }}</div>
              <div class="text-[11px] text-gray-400">{{ item.ticket_count }} vé</div>
            </div>
            <div class="font-bold text-emerald-400">{{ formatPrice(item.revenue) }}</div>
          </div>
          <div v-if="paymentBreakdown.length === 0" class="text-xs text-gray-500 text-center py-4">
            Chưa có giao dịch trong 30 ngày qua
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2 border-t border-gray-800">
          <button @click="showRevenueModal = false" class="px-4 py-2 rounded-xl bg-gray-800 text-xs font-bold text-gray-300 hover:text-white">Đóng</button>
          <button @click="showRevenueModal = false; $router.push('/admin/tickets')" class="px-4 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-500">Xem Đơn Đặt Vé →</button>
        </div>
      </div>
    </div>

    <!-- Modal Bảng Xếp Hạng Doanh Thu Phim -->
    <div v-if="showMovieRevenueModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div class="w-full max-w-xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-sm font-bold text-white flex items-center gap-2">
            <PieChart class="w-4 h-4 text-cinema-gold" />
            Doanh Thu Tất Cả Phim Đang Chiếu
          </h3>
          <button @click="showMovieRevenueModal = false" class="text-gray-400 hover:text-white p-1">✕</button>
        </div>
        <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
          <div
            v-for="(m, idx) in allMovieRevenue"
            :key="m.title"
            class="flex items-center justify-between bg-cinema-950/70 border border-gray-800/80 rounded-xl px-4 py-3 text-xs"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-6 h-6 rounded-lg bg-gray-800 text-cinema-gold font-black flex items-center justify-center shrink-0">{{ idx + 1 }}</span>
              <div class="truncate">
                <div class="font-bold text-white truncate">{{ m.title }}</div>
                <div class="text-[11px] text-gray-400">{{ m.ticket_count }} vé đã bán</div>
              </div>
            </div>
            <div class="font-bold text-emerald-400 shrink-0 ml-3">{{ formatPrice(m.revenue) }}</div>
          </div>
        </div>
        <div class="flex justify-end pt-2 border-t border-gray-800">
          <button @click="showMovieRevenueModal = false" class="px-4 py-2 rounded-xl bg-gray-800 text-xs font-bold text-gray-300 hover:text-white">Đóng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement
} from 'chart.js'
import { Bar, Doughnut } from 'vue-chartjs'
import { 
  DollarSign, 
  Ticket, 
  Film, 
  Users, 
  CalendarClock, 
  Clock, 
  RotateCw, 
  TrendingUp, 
  PieChart, 
  Receipt, 
  Activity 
} from 'lucide-vue-next'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

const refreshing = ref(false)
const lastUpdated = ref('')

const stats = ref({
  total_revenue: 0,
  total_tickets: 0,
  total_movies: 0,
  total_users: 0,
  chart_7_days: [],
  movie_revenue: []
})

const recentTickets = ref([])
const todayShowtimes = ref([])
const healthData = ref({
  overall: 'healthy',
  services: {}
})

const formatPrice = (val) => Number(val || 0).toLocaleString('vi-VN') + ' đ'
const formatDateTimeBadge = (d) => d ? dayjs(d).format('HH:mm - DD/MM') : ''

// Check whether any movie has generated revenue > 0
const hasMovieRevenue = computed(() => {
  const movies = stats.value.movie_revenue || []
  const total = movies.reduce((sum, m) => sum + Number(m.revenue || 0), 0)
  return total > 0
})

// Bar Chart Data for 7 Days
const barChartData = computed(() => {
  const data = stats.value.chart_7_days || []
  const labels = data.map(d => d.date_label || '')
  const revenues = data.map(d => Number(d.revenue || 0))

  const finalLabels = labels.length > 0 ? labels : ['6 ngày trước', '5 ngày trước', '4 ngày trước', '3 ngày trước', '2 ngày trước', 'Hôm qua', 'Hôm nay']
  const finalRevenues = revenues.length > 0 ? revenues : [0, 0, 0, 0, 0, 0, stats.value.total_revenue || 0]

  return {
    labels: finalLabels,
    datasets: [
      {
        label: 'Doanh thu (VNĐ)',
        backgroundColor: '#e11d48',
        borderRadius: 8,
        data: finalRevenues
      }
    ]
  }
})

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#9ca3af', font: { size: 10 } }
    },
    y: {
      grid: { color: '#1f2937' },
      ticks: { color: '#9ca3af', font: { size: 10 } }
    }
  }
}

// Doughnut Chart Data for Movie Revenue Share
const doughnutChartData = computed(() => {
  const movies = stats.value.movie_revenue || []
  const labels = movies.map(m => m.title)
  const revenues = movies.map(m => Number(m.revenue || 0))

  return {
    labels: labels,
    datasets: [
      {
        backgroundColor: ['#e11d48', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'],
        borderWidth: 0,
        data: revenues
      }
    ]
  }
})

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: '#d1d5db', font: { size: 10 }, boxWidth: 12 }
    }
  }
}

const selectedDays = ref(7)
const showRevenueModal = ref(false)
const showMovieRevenueModal = ref(false)
const allMovieRevenue = ref([])
const paymentBreakdown = ref([])

const changeChartDays = async (days) => {
  if (selectedDays.value === days) return
  selectedDays.value = days
  await loadAllData()
}

const loadAllData = async () => {
  refreshing.value = true
  try {
    const [statsRes, healthRes] = await Promise.all([
      api.get(`/admin/stats?days=${selectedDays.value}`),
      api.get('/admin/health')
    ])

    const data = statsRes.data
    // Hỗ trợ cả 2 chuẩn naming (camelCase từ backend kpi hoặc snake_case)
    stats.value = {
      total_revenue: data.kpi?.totalRevenue ?? data.total_revenue ?? 0,
      total_tickets: data.kpi?.totalTickets ?? data.total_tickets ?? 0,
      total_movies: data.kpi?.activeMovies ?? data.total_movies ?? 0,
      total_users: data.kpi?.totalUsers ?? data.total_users ?? 0,
      chart_7_days: data.chart7Days || data.chart_7_days || [],
      movie_revenue: data.movieRevenue || data.movie_revenue || []
    }
    allMovieRevenue.value = data.allMovieRevenue || stats.value.movie_revenue || []
    paymentBreakdown.value = data.paymentBreakdown || []
    recentTickets.value = data.recentTickets || data.recent_tickets || []
    todayShowtimes.value = data.nextShowtimes || data.today_showtimes || []
    healthData.value = healthRes.data

    lastUpdated.value = dayjs().format('HH:mm:ss')
  } catch (err) {
    console.error('Lỗi nạp dữ liệu Dashboard:', err)
  } finally {
    refreshing.value = false
  }
}

onMounted(() => {
  loadAllData()
})
</script>
