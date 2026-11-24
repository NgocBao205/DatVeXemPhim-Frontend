<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-blue-400">Phân Quyền & Tài Khoản</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Users class="w-6 h-6 text-cinema-gold" />
          Quản Lý Người Dùng & Phân Quyền
        </h1>
      </div>
      <div class="text-xs text-gray-400">
        Tổng số: <span class="font-bold text-white">{{ pagination.total }}</span> tài khoản
      </div>
    </div>

    <!-- Search & Filter Toolbar -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-4 shadow-xl">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <!-- Search input -->
        <div class="relative flex-grow max-w-md">
          <input 
            v-model="filters.search" 
            type="text" 
            placeholder="Tìm theo Tên, Email hoặc Số điện thoại..." 
            class="w-full pl-8 pr-4 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold"
            @input="handleSearchDebounce"
          />
          <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Role Filter -->
          <select 
            v-model="filters.role"
            @change="fetchUsers(1)"
            class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
          >
            <option value="">Tất cả vai trò</option>
            <option value="Customer">Khách hàng (Customer)</option>
            <option value="Staff">Nhân viên (Staff)</option>
            <option value="Admin">Quản trị viên (Admin)</option>
          </select>

          <!-- Status Filter -->
          <select 
            v-model="filters.status"
            @change="fetchUsers(1)"
            class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="Active">Hoạt động (Active)</option>
            <option value="Banned">Bị khóa (Banned)</option>
          </select>

          <button 
            @click="resetFilters" 
            class="p-2 rounded-xl bg-gray-800 text-gray-400 hover:text-white transition-all text-xs"
            title="Đặt lại bộ lọc"
          >
            <RotateCcw class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Tài Khoản</th>
              <th class="py-3.5 px-4">Số Điện Thoại</th>
              <th class="py-3.5 px-4">Điểm Tích Lũy</th>
              <th class="py-3.5 px-4">Vai Trò (Phân Quyền)</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
              <th class="py-3.5 px-4">Ngày Tham Gia</th>
              <th class="py-3.5 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60">
            <tr v-if="loadingUsers">
              <td colspan="7" class="py-12 text-center text-gray-500">
                <Loader2 class="w-6 h-6 animate-spin mx-auto text-cinema-gold mb-2" />
                Đang tải danh sách người dùng...
              </td>
            </tr>
            <tr v-else-if="users.length === 0">
              <td colspan="7" class="py-12 text-center text-gray-500">
                Không tìm thấy người dùng nào phù hợp.
              </td>
            </tr>
            <tr 
              v-for="u in users" 
              :key="u.id" 
              class="hover:bg-gray-800/30 transition-colors"
              :class="{'opacity-60 bg-red-950/10': u.status === 'Banned'}"
            >
              <!-- User Info + Avatar / Initials -->
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-cinema-800 border border-gray-700 flex items-center justify-center font-bold text-cinema-gold shrink-0">
                    <img v-if="u.avatar_url" :src="u.avatar_url" class="w-full h-full rounded-full object-cover" />
                    <span v-else>{{ (u.full_name || 'U').charAt(0).toUpperCase() }}</span>
                  </div>
                  <div>
                    <div class="font-bold text-white flex items-center gap-1.5">
                      {{ u.full_name }}
                      <span v-if="isCurrentUser(u)" class="text-[9px] px-1.5 py-0.2 rounded bg-cinema-crimson/20 text-cinema-crimson font-bold border border-cinema-crimson/30">
                        Bạn
                      </span>
                    </div>
                    <div class="text-[11px] text-gray-400 font-mono">{{ u.email }}</div>
                  </div>
                </div>
              </td>

              <!-- Phone -->
              <td class="py-3 px-4 font-mono text-gray-300">
                {{ u.phone || 'Chưa cập nhật' }}
              </td>

              <!-- Loyalty Points (Points badge) -->
              <td class="py-3 px-4">
                <div class="flex items-center gap-1 font-mono font-bold text-cinema-gold">
                  <Award class="w-3.5 h-3.5 text-cinema-gold" />
                  <span>{{ Number(u.loyalty_points || 0).toLocaleString('vi-VN') }}</span>
                  <span class="text-[10px] text-gray-500 font-normal">pts</span>
                </div>
              </td>

              <!-- Role Selector (Dropdown phân quyền) -->
              <td class="py-3 px-4">
                <select 
                  :value="u.role" 
                  :disabled="isCurrentUser(u)"
                  @change="handleRoleChange(u, $event.target.value)"
                  class="px-2.5 py-1 rounded-lg text-xs font-bold focus:outline-none transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed border"
                  :class="{
                    'bg-amber-500/10 text-amber-400 border-amber-500/30': u.role === 'Admin',
                    'bg-blue-500/10 text-blue-400 border-blue-500/30': u.role === 'Staff',
                    'bg-gray-800 text-gray-300 border-gray-700': u.role === 'Customer'
                  }"
                  :title="isCurrentUser(u) ? 'Không thể tự đổi quyền tài khoản của chính mình' : 'Bấm để đổi vai trò'"
                >
                  <option value="Customer" class="bg-cinema-950 text-gray-300">Customer</option>
                  <option value="Staff" class="bg-cinema-950 text-blue-400">Staff</option>
                  <option value="Admin" class="bg-cinema-950 text-amber-400">Admin</option>
                </select>
              </td>

              <!-- Status badge -->
              <td class="py-3 px-4">
                <span 
                  :class="u.status === 'Active' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-red-400 bg-red-500/10 border-red-500/30'"
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase border"
                >
                  {{ u.status }}
                </span>
              </td>

              <!-- Created date -->
              <td class="py-3 px-4 text-gray-400 font-mono">
                {{ formatDate(u.created_at) }}
              </td>

              <!-- Actions: View Detail Modal + Ban/Unban -->
              <td class="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                <!-- Chi tiết (Xem hồ sơ & Lịch sử đặt vé) -->
                <button 
                  @click="openUserDetail(u)"
                  class="p-1.5 rounded-lg bg-cinema-800 text-cinema-gold hover:bg-gray-700 transition-colors"
                  title="Xem chi tiết tài khoản & Lịch sử đặt vé"
                >
                  <Eye class="w-3.5 h-3.5" />
                </button>

                <!-- Current User Badge (Protected) -->
                <span 
                  v-if="isCurrentUser(u)"
                  class="text-[10px] text-gray-500 italic px-2 py-1"
                  title="Tài khoản đang đăng nhập hiện tại"
                >
                  Tài khoản hiện tại
                </span>

                <!-- Ban / Unban Toggle Button -->
                <button 
                  v-else
                  @click="toggleUserStatus(u)"
                  :class="u.status === 'Active' ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border-red-500/30' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white border-emerald-500/30'"
                  class="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all inline-flex items-center gap-1"
                >
                  <Ban v-if="u.status === 'Active'" class="w-3 h-3" />
                  <Check v-else class="w-3 h-3" />
                  <span>{{ u.status === 'Active' ? 'Khóa' : 'Mở khóa' }}</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="px-4 py-3 bg-cinema-950/80 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
        <div>
          Hiển thị trang <span class="font-bold text-white">{{ pagination.page }}</span> / {{ pagination.totalPages || 1 }} 
          (Tổng cộng {{ pagination.total }} tài khoản)
        </div>

        <div class="flex items-center gap-1.5">
          <button 
            @click="fetchUsers(pagination.page - 1)"
            :disabled="pagination.page <= 1"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang trước
          </button>
          
          <button 
            v-for="p in visiblePages" 
            :key="p"
            @click="fetchUsers(p)"
            class="w-7 h-7 rounded-lg text-xs font-bold transition-all flex items-center justify-center"
            :class="p === pagination.page ? 'bg-cinema-crimson text-white shadow-sm' : 'bg-cinema-900 border border-gray-700 text-gray-300 hover:bg-gray-800'"
          >
            {{ p }}
          </button>

          <button 
            @click="fetchUsers(pagination.page + 1)"
            :disabled="pagination.page >= pagination.totalPages"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>

    <!-- User Detail & Order History Modal -->
    <div 
      v-if="selectedUser" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-2xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <div class="flex items-center gap-2">
            <UserCircle class="w-5 h-5 text-cinema-gold" />
            <h3 class="text-base font-bold text-white">Hồ Sơ & Lịch Sử Đặt Vé</h3>
          </div>
          <button @click="selectedUser = null" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        <!-- Profile Overview Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="p-3 rounded-xl bg-cinema-950 border border-gray-800 space-y-1.5">
            <div class="text-gray-500 font-bold uppercase text-[10px]">Họ và Tên</div>
            <div class="font-bold text-white text-sm">{{ selectedUser.full_name }}</div>
            <div class="text-gray-400 font-mono">{{ selectedUser.email }}</div>
            <div class="text-gray-400 font-mono">SĐT: {{ selectedUser.phone || 'Chưa cung cấp' }}</div>
          </div>

          <div class="p-3 rounded-xl bg-cinema-950 border border-gray-800 space-y-1.5">
            <div class="text-gray-500 font-bold uppercase text-[10px]">Thông Tin Thành Viên</div>
            <div class="flex items-center gap-2">
              <span class="text-cinema-gold font-bold font-mono text-sm">
                ★ {{ Number(selectedUser.loyalty_points || 0).toLocaleString('vi-VN') }} Điểm
              </span>
              <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-gray-800 text-gray-300">
                {{ selectedUser.role }}
              </span>
            </div>
            <div class="text-gray-400">Ngày sinh: {{ formatDate(selectedUser.date_of_birth) || 'Chưa cập nhật' }}</div>
            <div class="text-gray-400">Lần đăng nhập cuối: {{ formatDateTime(selectedUser.last_login) || 'Chưa ghi nhận' }}</div>
          </div>
        </div>

        <!-- Order / Ticket History -->
        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center justify-between">
            <span>Lịch Sử Đặt Vé ({{ (selectedUser.tickets || []).length }} giao dịch)</span>
          </h4>

          <div v-if="!selectedUser.tickets || selectedUser.tickets.length === 0" class="p-6 text-center text-gray-500 rounded-xl bg-cinema-950 border border-gray-800 text-xs">
            Khách hàng này chưa thực hiện giao dịch đặt vé nào.
          </div>

          <div v-else class="space-y-2 max-h-60 overflow-y-auto pr-1">
            <div 
              v-for="t in selectedUser.tickets" 
              :key="t.id"
              class="p-3 rounded-xl bg-cinema-950 border border-gray-800 flex items-center justify-between gap-3 text-xs"
            >
              <div class="flex items-center gap-2.5">
                <img :src="t.poster_url || 'https://via.placeholder.com/40x60'" class="w-8 h-11 object-cover rounded border border-gray-800 shrink-0" />
                <div>
                  <div class="font-bold text-white">{{ t.movie_title }}</div>
                  <div class="text-[11px] text-gray-400 font-mono">
                    {{ t.room_name }} • {{ formatDateTime(t.start_time) }}
                  </div>
                </div>
              </div>

              <div class="text-right shrink-0">
                <div class="font-bold text-cinema-crimson font-mono">{{ formatPrice(t.total_price) }}</div>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {{ t.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import dayjs from 'dayjs'
import { 
  Users, 
  Search, 
  RotateCcw, 
  Eye, 
  Ban, 
  Check, 
  Award, 
  UserCircle, 
  Loader2 
} from 'lucide-vue-next'

const authStore = useAuthStore()

const users = ref([])
const loadingUsers = ref(false)
const selectedUser = ref(null)

// Current logged in admin ID
const currentUserId = computed(() => authStore.user?.id)

const isCurrentUser = (u) => {
  return Number(u.id) === Number(currentUserId.value)
}

// Pagination State
const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

// Search & Filter State
const filters = reactive({
  search: '',
  role: '',
  status: ''
})

let debounceTimer = null
const handleSearchDebounce = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    fetchUsers(1)
  }, 350)
}

const resetFilters = () => {
  filters.search = ''
  filters.role = ''
  filters.status = ''
  fetchUsers(1)
}

// Formatters
const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : null
const formatDateTime = (d) => d ? dayjs(d).format('HH:mm - DD/MM/YYYY') : null
const formatPrice = (p) => Number(p || 0).toLocaleString('vi-VN') + ' đ'

// Visible pagination buttons
const visiblePages = computed(() => {
  const pages = []
  const total = pagination.totalPages || 1
  const cur = pagination.page
  const start = Math.max(1, cur - 2)
  const end = Math.min(total, cur + 2)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// Fetch Users with Search, Filters & Pagination
const fetchUsers = async (page = 1) => {
  loadingUsers.value = true
  try {
    const params = {
      page,
      limit: pagination.limit
    }
    if (filters.search) params.search = filters.search
    if (filters.role) params.role = filters.role
    if (filters.status) params.status = filters.status

    const res = await api.get('/admin/users', { params })
    if (res.data?.data) {
      users.value = res.data.data
      pagination.page = res.data.pagination.page
      pagination.limit = res.data.pagination.limit
      pagination.total = res.data.pagination.total
      pagination.totalPages = res.data.pagination.totalPages
    } else {
      users.value = res.data
    }
  } catch (err) {
    console.error('Lỗi lấy danh sách user:', err)
  } finally {
    loadingUsers.value = false
  }
}

// Toggle Ban/Unban Status (Protected against self-ban)
const toggleUserStatus = async (user) => {
  if (isCurrentUser(user)) {
    alert('Bảo vệ an toàn: Bạn không thể tự khóa tài khoản của chính mình!')
    return
  }

  const nextStatus = user.status === 'Active' ? 'Banned' : 'Active'
  const actionText = nextStatus === 'Banned' ? 'KHÓA (Ban)' : 'KÍCH HOẠT LẠI'
  
  if (!confirm(`Xác nhận ${actionText} tài khoản:\n- Họ tên: ${user.full_name}\n- Email: ${user.email}`)) return

  try {
    const res = await api.patch(`/admin/users/${user.id}/status`, { status: nextStatus })
    user.status = nextStatus
    alert(res.data?.message || 'Cập nhật trạng thái người dùng thành công!')
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi cập nhật trạng thái user')
  }
}

// Change Role (Protected against self-demote)
const handleRoleChange = async (user, newRole) => {
  if (isCurrentUser(user) && newRole !== 'Admin') {
    alert('Bảo vệ an toàn: Bạn không thể tự hạ quyền Admin của chính mình!')
    return
  }

  const confirmChange = confirm(
    `Xác nhận phân quyền tài khoản:\n` +
    `- Người dùng: ${user.full_name}\n` +
    `- Vai trò mới: [${newRole}]\n\n` +
    `Bạn có chắc chắn muốn thực hiện thao tác này?`
  )
  if (!confirmChange) {
    // Revert visual dropdown
    fetchUsers(pagination.page)
    return
  }

  try {
    const res = await api.patch(`/admin/users/${user.id}/role`, { role: newRole })
    user.role = newRole
    alert(res.data?.message || 'Phân quyền người dùng thành công!')
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi cập nhật vai trò')
    fetchUsers(pagination.page)
  }
}

// View User Detail Modal
const openUserDetail = async (user) => {
  try {
    const res = await api.get(`/admin/users/${user.id}`)
    selectedUser.value = res.data
  } catch (err) {
    alert('Lỗi tải chi tiết người dùng')
  }
}

onMounted(() => {
  fetchUsers(1)
})
</script>
