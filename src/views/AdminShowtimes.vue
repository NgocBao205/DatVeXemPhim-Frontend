<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-crimson">Xếp Lịch Chiếu Tự Động</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <CalendarClock class="w-6 h-6 text-cinema-gold" />
          Quản Lý & Xếp Suất Chiếu
        </h1>
      </div>
      <button 
        @click="showBulkModal = true"
        class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-crimson/25 flex items-center gap-2 shrink-0"
      >
        <PlusCircle class="w-4 h-4" />
        Xếp Lịch Hàng Loạt (Bulk)
      </button>
    </div>

    <!-- Bulk Scheduling Modal -->
    <div 
      v-if="showBulkModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div class="w-full max-w-lg bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <CalendarClock class="w-5 h-5 text-cinema-gold" />
            Tạo Suất Chiếu Hàng Loạt
          </h3>
          <button @click="showBulkModal = false" class="text-gray-400 hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleBulkCreate" class="space-y-4">
          <!-- Select Movie -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Chọn Phim</label>
            <select 
              v-model="bulkForm.movie_id" 
              required
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            >
              <option value="" disabled>-- Chọn phim đang chiếu --</option>
              <option v-for="m in movies" :key="m.id" :value="m.id">
                {{ m.title }} ({{ m.duration }} phút)
              </option>
            </select>
          </div>

          <!-- Select Room -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Chọn Phòng Chiếu</label>
            <select 
              v-model="bulkForm.room_id" 
              required
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            >
              <option value="" disabled>-- Chọn phòng chiếu --</option>
              <option v-for="r in rooms" :key="r.id" :value="r.id">
                {{ r.name }} (Sức chứa: {{ r.capacity }} ghế)
              </option>
            </select>
          </div>

          <!-- Base Price -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Giá vé cơ bản (VNĐ)</label>
            <input 
              v-model="bulkForm.base_price"
              type="number"
              required
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            />
          </div>

          <!-- Times list (comma or newline separated) -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Danh sách giờ chiếu (Mỗi dòng một mốc thời gian ISO hoặc chuẩn YYYY-MM-DD HH:mm)
            </label>
            <textarea 
              v-model="bulkForm.start_times_text"
              rows="4"
              required
              placeholder="VD:&#10;2026-11-20 18:00&#10;2026-11-20 20:30&#10;2026-11-20 23:00"
              class="w-full px-4 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 text-xs font-mono focus:outline-none focus:border-cinema-gold"
            ></textarea>
            <p class="text-[10px] text-gray-500 mt-1">
              Hệ thống tự động cộng 30 phút dọn rạp và phát hiện đụng lịch trước khi ghi vào Database.
            </p>
          </div>

          <div v-if="bulkError" class="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {{ bulkError }}
          </div>

          <button
            type="submit"
            :disabled="bulkLoading"
            class="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-cinema-crimson hover:bg-cinema-crimsonHover active:scale-95 transition-all shadow-md shadow-cinema-crimson/25 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Loader2 v-if="bulkLoading" class="w-4 h-4 animate-spin" />
            <span>{{ bulkLoading ? 'Đang kiểm tra đụng giờ...' : 'Lưu Suất Chiếu Hàng Loạt' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Showtimes List Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Phim</th>
              <th class="py-3.5 px-4">Phòng</th>
              <th class="py-3.5 px-4">Giờ Bắt Đầu</th>
              <th class="py-3.5 px-4">Giờ Kết Thúc (Kèm dọn dẹp)</th>
              <th class="py-3.5 px-4">Giá Vé Gốc</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60">
            <tr v-for="st in showtimes" :key="st.id" class="hover:bg-gray-800/30 transition-colors">
              <td class="py-3 px-4 font-bold text-white">{{ st.movie_title }}</td>
              <td class="py-3 px-4 text-cinema-gold font-semibold">{{ st.room_name }}</td>
              <td class="py-3 px-4 text-gray-200">{{ formatDateTime(st.start_time) }}</td>
              <td class="py-3 px-4 text-gray-400">{{ formatDateTime(st.end_time) }}</td>
              <td class="py-3 px-4 font-bold text-cinema-crimson">{{ formatPrice(st.base_price) }}</td>
              <td class="py-3 px-4">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  {{ st.status }}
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
import { ref, reactive, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { CalendarClock, PlusCircle, Loader2 } from 'lucide-vue-next'

const showtimes = ref([])
const movies = ref([])
const rooms = ref([])

const showBulkModal = ref(false)
const bulkLoading = ref(false)
const bulkError = ref('')

const bulkForm = reactive({
  movie_id: '',
  room_id: '',
  base_price: 75000,
  start_times_text: ''
})

const formatPrice = (v) => Number(v || 0).toLocaleString('vi-VN') + ' đ'
const formatDateTime = (d) => dayjs(d).format('HH:mm - DD/MM/YYYY')

const fetchAll = async () => {
  try {
    const [stRes, mRes, rRes] = await Promise.all([
      api.get('/showtimes'),
      api.get('/movies'),
      api.get('/rooms')
    ])
    showtimes.value = stRes.data
    movies.value = mRes.data
    rooms.value = rRes.data
  } catch (err) {
    console.error('Lỗi tải dữ liệu:', err)
  }
}

const handleBulkCreate = async () => {
  bulkError.value = ''
  bulkLoading.value = true

  const times = bulkForm.start_times_text
    .split('\n')
    .map(t => t.trim())
    .filter(t => t.length > 0)

  if (times.length === 0) {
    bulkError.value = 'Vui lòng nhập ít nhất 1 khung giờ chiếu'
    bulkLoading.value = false
    return
  }

  try {
    const res = await api.post('/showtimes/bulk', {
      movie_id: bulkForm.movie_id,
      room_id: bulkForm.room_id,
      base_price: bulkForm.base_price,
      start_times: times
    })

    alert(res.data?.message || 'Tạo lịch chiếu thành công!')
    showBulkModal.value = false
    bulkForm.start_times_text = ''
    fetchAll()
  } catch (err) {
    bulkError.value = err.response?.data?.message || 'Lỗi xếp lịch chiếu'
  } finally {
    bulkLoading.value = false
  }
}

onMounted(() => {
  fetchAll()
})
</script>
