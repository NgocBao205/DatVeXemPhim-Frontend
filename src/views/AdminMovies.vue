<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-gold">Khu Vực Quản Trị Phim</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Film class="w-6 h-6 text-cinema-crimson" />
          Quản Lý Phim & Nhập TMDB
        </h1>
      </div>
      <div class="flex items-center gap-3">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Tìm phim theo tên..." 
          class="px-4 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold"
          @input="fetchMovies"
        />
        <button 
          @click="showImportModal = true"
          class="px-4 py-2 rounded-xl text-xs font-bold text-cinema-950 bg-gradient-to-r from-cinema-gold to-amber-300 hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-gold/20 flex items-center gap-2 shrink-0"
        >
          <DownloadCloud class="w-4 h-4" />
          Nhập Phim TMDB
        </button>
      </div>
    </div>

    <!-- TMDB Import Modal -->
    <div 
      v-if="showImportModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div class="w-full max-w-md bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <DownloadCloud class="w-5 h-5 text-cinema-gold" />
            Nhập Dữ Liệu TMDB
          </h3>
          <button @click="showImportModal = false" class="text-gray-400 hover:text-white">✕</button>
        </div>

        <form @submit.prevent="handleImportTMDB" class="space-y-4">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">TMDB Movie ID</label>
            <input
              v-model="tmdbId"
              type="number"
              required
              placeholder="VD: 533535 (Deadpool), 157336 (Interstellar)"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cinema-gold"
            />
            <p class="text-[11px] text-gray-500 mt-1">Lấy ID từ URL themoviedb.org/movie/[id]</p>
          </div>

          <div 
            v-if="importMessage" 
            class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs"
          >
            {{ importMessage }}
          </div>

          <button
            type="submit"
            :disabled="importLoading"
            class="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-cinema-950 bg-gradient-to-r from-cinema-gold to-amber-300 hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-gold/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Loader2 v-if="importLoading" class="w-4 h-4 animate-spin" />
            <span>{{ importLoading ? 'Đang kéo diễn viên & poster...' : 'Bắt Đầu Nhập Phim' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Movie Detail Modal -->
    <div 
      v-if="selectedMovieDetail" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div class="w-full max-w-2xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Film class="w-5 h-5 text-cinema-gold" />
            Chi Tiết Phim: {{ selectedMovieDetail.title }}
          </h3>
          <button @click="selectedMovieDetail = null" class="text-gray-400 hover:text-white">✕</button>
        </div>

        <div class="flex flex-col sm:flex-row gap-5">
          <img 
            :src="selectedMovieDetail.poster_url" 
            class="w-40 aspect-[2/3] object-cover rounded-xl shadow-lg border border-gray-800 shrink-0 mx-auto"
          />
          <div class="space-y-3 flex-grow text-xs">
            <div>
              <span class="text-gray-500 font-bold uppercase">Thời lượng:</span>
              <span class="text-white ml-2">{{ selectedMovieDetail.duration }} phút</span>
            </div>
            <div>
              <span class="text-gray-500 font-bold uppercase">Trạng thái:</span>
              <span class="text-cinema-gold ml-2 font-bold">{{ selectedMovieDetail.status }}</span>
            </div>
            <div>
              <span class="text-gray-500 font-bold uppercase">Thể loại:</span>
              <span class="text-gray-300 ml-2">{{ (selectedMovieDetail.genres || []).join(', ') || 'Chưa phân loại' }}</span>
            </div>
            <div>
              <span class="text-gray-500 font-bold uppercase">Tóm tắt nội dung:</span>
              <p class="text-gray-300 mt-1 leading-relaxed">{{ selectedMovieDetail.overview }}</p>
            </div>
          </div>
        </div>

        <!-- Cast / Actors List -->
        <div v-if="selectedMovieDetail.actors && selectedMovieDetail.actors.length > 0">
          <h4 class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Dàn Diễn Viên Đã Lưu</h4>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div 
              v-for="a in selectedMovieDetail.actors" 
              :key="a.id"
              class="flex items-center gap-2 p-2 rounded-lg bg-cinema-950 border border-gray-800"
            >
              <img :src="a.avatar_url || 'https://via.placeholder.com/80x80'" class="w-7 h-7 rounded-full object-cover" />
              <div class="truncate">
                <div class="text-[11px] font-bold text-white truncate">{{ a.name }}</div>
                <div class="text-[10px] text-gray-400 truncate">{{ a.character_name }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Movies List Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Tên Phim</th>
              <th class="py-3.5 px-4">Thời Lượng</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
              <th class="py-3.5 px-4">Đổi Trạng Thái</th>
              <th class="py-3.5 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60">
            <tr v-for="m in movies" :key="m.id" class="hover:bg-gray-800/30 transition-colors">
              <td class="py-3 px-4 flex items-center gap-3">
                <img :src="m.poster_url" class="w-9 h-12 object-cover rounded shadow border border-gray-800 shrink-0" />
                <span class="font-bold text-white line-clamp-1 max-w-[220px]">{{ m.title }}</span>
              </td>
              <td class="py-3 px-4 text-gray-300">{{ m.duration }} phút</td>
              <td class="py-3 px-4">
                <span 
                  :class="{
                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/30': m.status === 'Đang chiếu',
                    'bg-amber-500/10 text-amber-400 border-amber-500/30': m.status === 'Sắp chiếu',
                    'bg-gray-700/30 text-gray-400 border-gray-600': m.status === 'Lưu trữ'
                  }"
                  class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border"
                >
                  {{ m.status }}
                </span>
              </td>
              <td class="py-3 px-4">
                <select 
                  :value="m.status" 
                  @change="handleStatusChange(m.id, $event.target.value)"
                  class="px-2.5 py-1 rounded-lg bg-cinema-950 border border-gray-700 text-gray-300 text-xs focus:outline-none focus:border-cinema-gold"
                >
                  <option value="Sắp chiếu">Sắp chiếu</option>
                  <option value="Đang chiếu">Đang chiếu</option>
                  <option value="Lưu trữ">Lưu trữ</option>
                </select>
              </td>
              <td class="py-3 px-4 text-right">
                <button 
                  @click="openMovieDetail(m.id)"
                  class="px-3 py-1.5 rounded-lg bg-cinema-800 text-cinema-gold hover:bg-cinema-700 transition-all font-semibold"
                >
                  Xem Chi Tiết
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
import { Film, DownloadCloud, Loader2 } from 'lucide-vue-next'

const movies = ref([])
const tmdbId = ref('')
const searchQuery = ref('')
const showImportModal = ref(false)
const importLoading = ref(false)
const importMessage = ref('')
const selectedMovieDetail = ref(null)

const fetchMovies = async () => {
  try {
    const params = {}
    if (searchQuery.value) params.search = searchQuery.value
    const res = await api.get('/movies', { params })
    movies.value = res.data
  } catch (err) {
    console.error('Lỗi lấy danh sách phim:', err)
  }
}

const openMovieDetail = async (id) => {
  try {
    const res = await api.get(`/movies/${id}`)
    selectedMovieDetail.value = res.data
  } catch (err) {
    alert('Không thể tải chi tiết bộ phim này')
  }
}

const handleStatusChange = async (id, newStatus) => {
  try {
    await api.patch(`/movies/${id}/status`, { status: newStatus })
    alert(`Đã cập nhật trạng thái phim thành: ${newStatus}`)
    fetchMovies()
  } catch (err) {
    alert('Lỗi cập nhật trạng thái phim')
  }
}

const handleImportTMDB = async () => {
  if (!tmdbId.value) return
  importLoading.value = true
  importMessage.value = ''
  try {
    const res = await api.post('/movies/fetch-tmdb', { tmdb_id: tmdbId.value })
    importMessage.value = res.data?.message || 'Import thành công!'
    tmdbId.value = ''
    setTimeout(() => {
      showImportModal.value = false
      importMessage.value = ''
    }, 1500)
    fetchMovies()
  } catch (err) {
    importMessage.value = err.response?.data?.message || 'Lỗi kéo dữ liệu TMDB'
  } finally {
    importLoading.value = false
  }
}

onMounted(() => {
  fetchMovies()
})
</script>
