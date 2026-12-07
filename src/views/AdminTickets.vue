<template>
  <div class="space-y-8">
    <div ref="sectionHeaderRef" class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 scroll-mt-6">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-crimson">Giao Dịch Bán Vé</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Ticket class="w-6 h-6 text-cinema-gold" />
          Quản Lý Vé & Đơn Đặt Hàng
        </h1>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Filter Status -->
        <select
          v-model="statusFilter"
          @change="handleFilterChange"
          class="px-3 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="Đã thanh toán">Đã thanh toán</option>
          <option value="Đã xác nhận vào rạp">Đã xác nhận vào rạp</option>
          <option value="Hủy">Hủy</option>
        </select>

        <!-- Search Input -->
        <div class="relative">
          <input 
            v-model="searchKey" 
            @input="handleSearchInput"
            type="text" 
            placeholder="Tìm theo mã vé, tên khách, phim..." 
            class="pl-8 pr-4 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold w-56 sm:w-64"
          />
          <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
        </div>

        <!-- Refresh Button -->
        <button 
          @click="fetchTickets(pagination.page, false)" 
          :disabled="loadingTickets"
          class="px-3 py-2 rounded-xl bg-cinema-800 border border-gray-700 text-xs font-bold text-gray-200 hover:text-white disabled:opacity-50 transition-all flex items-center gap-1.5"
        >
          <RotateCw class="w-3.5 h-3.5" :class="{ 'animate-spin text-cinema-gold': loadingTickets }" />
          <span>Làm mới</span>
        </button>
      </div>
    </div>

    <!-- Revenue Summary (30 Days - 4 Equal Cards) -->
    <div v-if="revenueSummary.totalRevenue !== null" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2 shadow-xl">
        <div class="text-xs text-emerald-400 font-bold uppercase tracking-wide">  Doanh Thu 30 Ngày Qua</div>
        <div class="text-2xl font-black text-emerald-400">{{ formatPrice(revenueSummary.totalRevenue) }}</div>
        <p class="text-[11px] text-emerald-400/80 font-medium">Tổng thu từ {{ revenueSummary.totalTickets }} vé đã bán</p>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2 shadow-xl">
        <div class="text-xs font-bold uppercase tracking-wider text-gray-400">Thanh Toán VietQR</div>
        <div class="text-2xl font-black text-white">{{ formatPrice(vietqrStats.revenue) }}</div>
        <p class="text-[11px] text-gray-400 font-medium">{{ vietqrStats.ticket_count }} vé thanh toán qua VietQR</p>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2 shadow-xl">
        <div class="text-xs font-bold uppercase tracking-wider text-gray-400">Thanh Toán Tại Quầy</div>
        <div class="text-2xl font-black text-white">{{ formatPrice(cashStats.revenue) }}</div>
        <p class="text-[11px] text-gray-400 font-medium">{{ cashStats.ticket_count }} vé thanh toán bằng tiền mặt</p>
      </div>

      <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-5 space-y-2 shadow-xl">
        <div class="text-xs font-bold uppercase tracking-wider text-gray-400">Tài Khoản Giao Dịch</div>
        <div class="text-2xl font-black text-white">{{ revenueSummary.uniqueBuyers }}</div>
        <p class="text-[11px] text-gray-400 font-medium">Tài khoản có phát sinh giao dịch</p>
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
          <tbody 
            class="divide-y divide-gray-800/60 transition-opacity"
            :class="{ 'opacity-50 pointer-events-none': loadingTickets }"
          >
            <tr v-if="!loadingTickets && paginatedTickets.length === 0">
              <td colspan="8" class="py-12 text-center text-gray-500">
                Không tìm thấy đơn đặt vé nào phù hợp.
              </td>
            </tr>
            <tr v-for="t in paginatedTickets" :key="t.id" class="hover:bg-gray-800/30 transition-colors">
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

      <!-- Pagination Footer -->
      <div class="px-4 py-3 bg-cinema-950/80 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
        <div>
          Hiển thị trang <span class="font-bold text-white">{{ pagination.page }}</span> / {{ totalPages }} 
          (Tổng cộng {{ totalItems }} vé)
        </div>

        <div class="flex items-center gap-1.5">
          <button 
            @click="changePage(pagination.page - 1)"
            :disabled="pagination.page <= 1 || loadingTickets"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang trước
          </button>

          <button 
            v-for="p in visiblePages" 
            :key="p"
            @click="changePage(p)"
            :disabled="loadingTickets"
            class="w-7 h-7 rounded-lg text-xs font-bold transition-all flex items-center justify-center"
            :class="p === pagination.page ? 'bg-cinema-crimson text-white shadow-sm' : 'bg-cinema-900 border border-gray-700 text-gray-300 hover:bg-gray-800'"
          >
            {{ p }}
          </button>

          <button 
            @click="changePage(pagination.page + 1)"
            :disabled="pagination.page >= totalPages || loadingTickets"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { Ticket, Search, RotateCw } from 'lucide-vue-next'

const tickets = ref([])
const loadingTickets = ref(false)
const isServerPaginated = ref(false)
const searchKey = ref('')
const statusFilter = ref('')
const sectionHeaderRef = ref(null)
let searchDebounce = null

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

const formatPrice = (v) => Number(v || 0).toLocaleString('vi-VN') + ' đ'
const formatDateTime = (d) => dayjs(d).format('HH:mm DD/MM/YYYY')

const fetchTickets = async (page = 1, shouldScroll = false) => {
  if (page < 1) return
  loadingTickets.value = true
  try {
    const params = {
      page,
      limit: pagination.limit
    }
    if (searchKey.value.trim()) params.search = searchKey.value.trim()
    if (statusFilter.value) params.status = statusFilter.value

    const res = await api.get('/admin/tickets', { params })
    if (res.data?.data && res.data?.pagination) {
      isServerPaginated.value = true
      tickets.value = res.data.data
      pagination.page = res.data.pagination.page
      pagination.limit = res.data.pagination.limit || pagination.limit
      pagination.total = res.data.pagination.total
      pagination.totalPages = res.data.pagination.totalPages || 1
    } else {
      isServerPaginated.value = false
      tickets.value = Array.isArray(res.data) ? res.data : []
      pagination.page = page
    }

    if (shouldScroll) {
      await nextTick()
      sectionHeaderRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  } catch (err) {
    console.error('Lỗi lấy danh sách vé:', err)
  } finally {
    loadingTickets.value = false
  }
}

const filteredTickets = computed(() => {
  if (isServerPaginated.value) return tickets.value

  return tickets.value.filter(t => {
    if (statusFilter.value && t.status !== statusFilter.value) return false
    if (!searchKey.value.trim()) return true

    const q = searchKey.value.trim().toLowerCase()
    return (
      t.id?.toString().includes(q) ||
      `#cine-${t.id}`.includes(q) ||
      (t.booking_code && t.booking_code.toLowerCase().includes(q)) ||
      (t.customer_name && t.customer_name.toLowerCase().includes(q)) ||
      (t.customer_email && t.customer_email.toLowerCase().includes(q)) ||
      (t.movie_title && t.movie_title.toLowerCase().includes(q)) ||
      (t.seat_id && t.seat_id.toLowerCase().includes(q))
    )
  })
})

const totalItems = computed(() => {
  return isServerPaginated.value ? pagination.total : filteredTickets.value.length
})

const totalPages = computed(() => {
  if (isServerPaginated.value) return pagination.totalPages || 1
  return Math.max(1, Math.ceil(filteredTickets.value.length / pagination.limit))
})

const paginatedTickets = computed(() => {
  if (isServerPaginated.value) return tickets.value
  const start = (pagination.page - 1) * pagination.limit
  return filteredTickets.value.slice(start, start + pagination.limit)
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const cur = pagination.page
  const start = Math.max(1, cur - 2)
  const end = Math.min(total, cur + 2)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

const changePage = async (targetPage) => {
  if (targetPage < 1 || targetPage > totalPages.value || targetPage === pagination.page) return

  if (isServerPaginated.value) {
    await fetchTickets(targetPage, true)
  } else {
    pagination.page = targetPage
    await nextTick()
    sectionHeaderRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const handleFilterChange = () => {
  if (isServerPaginated.value) {
    fetchTickets(1, false)
  } else {
    pagination.page = 1
  }
}

const handleSearchInput = () => {
  clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    handleFilterChange()
  }, 300)
}

const revenueSummary = ref({
  totalRevenue: null,
  totalTickets: 0,
  uniqueBuyers: 0,
  paymentBreakdown: []
})

const vietqrStats = computed(() => {
  const found = revenueSummary.value.paymentBreakdown.find(p => (p.payment_method || '').toLowerCase().includes('vietqr'))
  return { revenue: Number(found?.revenue || 0), ticket_count: Number(found?.ticket_count || 0) }
})

const cashStats = computed(() => {
  const found = revenueSummary.value.paymentBreakdown.find(p => !(p.payment_method || '').toLowerCase().includes('vietqr'))
  return { revenue: Number(found?.revenue || 0), ticket_count: Number(found?.ticket_count || 0) }
})

const fetchRevenueSummary = async () => {
  try {
    const res = await api.get('/admin/stats')
    revenueSummary.value = {
      totalRevenue: res.data?.kpi?.totalRevenue ?? 0,
      totalTickets: res.data?.kpi?.totalTickets ?? 0,
      uniqueBuyers: res.data?.kpi?.uniqueBuyers ?? 0,
      paymentBreakdown: res.data?.paymentBreakdown || []
    }
  } catch (err) {
    console.error('Lỗi tải tóm tắt doanh thu:', err)
  }
}

onMounted(() => {
  fetchTickets(1, false)
  fetchRevenueSummary()
})
</script>