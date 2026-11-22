<template>
  <div class="space-y-8">
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-blue-400">Phân Quyền & Tài Khoản</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Users class="w-6 h-6 text-cinema-gold" />
          Quản Lý Người Dùng & Phân Quyền
        </h1>
      </div>
      <div class="text-xs text-gray-400">
        Tổng số: <span class="font-bold text-white">{{ users.length }}</span> tài khoản
      </div>
    </div>

    <!-- Users Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">ID</th>
              <th class="py-3.5 px-4">Họ và Tên</th>
              <th class="py-3.5 px-4">Email</th>
              <th class="py-3.5 px-4">Số Điện Thoại</th>
              <th class="py-3.5 px-4">Vai Trò (Role)</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
              <th class="py-3.5 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60">
            <tr v-for="u in users" :key="u.id" class="hover:bg-gray-800/30 transition-colors">
              <td class="py-3 px-4 font-mono font-bold text-gray-500">#{{ u.id }}</td>
              <td class="py-3 px-4 font-bold text-white">{{ u.full_name }}</td>
              <td class="py-3 px-4 text-gray-300 font-mono">{{ u.email }}</td>
              <td class="py-3 px-4 text-gray-400">{{ u.phone || 'Chưa cung cấp' }}</td>
              <td class="py-3 px-4">
                <span 
                  :class="{
                    'bg-amber-500/10 text-amber-400 border-amber-500/30': u.role === 'Admin',
                    'bg-blue-500/10 text-blue-400 border-blue-500/30': u.role === 'Staff',
                    'bg-gray-800 text-gray-300 border-gray-700': u.role === 'Customer'
                  }"
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase border"
                >
                  {{ u.role }}
                </span>
              </td>
              <td class="py-3 px-4">
                <span 
                  :class="u.status === 'Active' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-red-400 bg-red-500/10 border-red-500/30'"
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase border"
                >
                  {{ u.status }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <button 
                  @click="toggleUserStatus(u)"
                  :class="u.status === 'Active' ? 'text-red-400 hover:text-red-300' : 'text-emerald-400 hover:text-emerald-300'"
                  class="font-semibold text-xs transition-colors"
                >
                  {{ u.status === 'Active' ? 'Khóa (Ban)' : 'Kích hoạt' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { Users } from 'lucide-vue-next'

const users = ref([])

const fetchUsers = async () => {
  try {
    const res = await api.get('/admin/users')
    users.value = res.data
  } catch (err) {
    console.error('Lỗi lấy danh sách user:', err)
  }
}

const toggleUserStatus = async (user) => {
  const nextStatus = user.status === 'Active' ? 'Banned' : 'Active'
  if (!confirm(`Bạn có chắc muốn ${nextStatus === 'Banned' ? 'khóa' : 'mở khóa'} tài khoản ${user.full_name}?`)) return
  try {
    await api.patch(`/admin/users/${user.id}/status`, { status: nextStatus })
    user.status = nextStatus
    alert('Cập nhật trạng thái người dùng thành công!')
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi cập nhật trạng thái user')
  }
}

onMounted(() => {
  fetchUsers()
})
</script>
