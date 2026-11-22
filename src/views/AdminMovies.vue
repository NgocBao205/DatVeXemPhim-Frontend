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
      <div class="flex flex-wrap items-center gap-3">
        <!-- Filter Status Dropdown -->
        <select 
          v-model="statusFilter"
          @change="fetchMovies"
          class="px-3 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="Đang chiếu">Đang chiếu</option>
          <option value="Sắp chiếu">Sắp chiếu</option>
          <option value="Lưu trữ">Lưu trữ</option>
        </select>

        <!-- Search input -->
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

    <!-- TMDB Import Modal (Fixed z-[100] trùm lên Header) -->
    <div 
      v-if="showImportModal" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-md bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <DownloadCloud class="w-5 h-5 text-cinema-gold" />
            Nhập Phim Tự Động Từ TMDB
          </h3>
          <button @click="showImportModal = false" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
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
            <p class="text-[11px] text-gray-500 mt-1">
              Hệ thống tự động tải: Độ tuổi (P, T13, T16, T18), Trailer YouTube, Điểm vote TMDB & Diễn viên.
            </p>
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
            <span>{{ importLoading ? 'Đang phân tích credits & trailers...' : 'Bắt Đầu Nhập Phim' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Movie Detail & Edit Modal (Fixed z-[100] trùm hoàn toàn màn hình) -->
    <div 
      v-if="selectedMovieDetail" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-2xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <div class="flex items-center gap-2.5">
            <Film class="w-5 h-5 text-cinema-gold" />
            <h3 class="text-base font-bold text-white">
              {{ isEditing ? 'Chỉnh Sửa Phim: ' + selectedMovieDetail.title : 'Chi Tiết Phim: ' + selectedMovieDetail.title }}
            </h3>
          </div>
          <div class="flex items-center gap-3">
            <button 
              v-if="!isEditing"
              @click="isEditing = true"
              class="px-3 py-1 rounded-lg bg-cinema-crimson/20 border border-cinema-crimson/40 text-cinema-crimson hover:bg-cinema-crimson hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Pencil class="w-3.5 h-3.5" />
              Chỉnh Sửa
            </button>
            <button @click="closeMovieDetail" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
          </div>
        </div>

        <!-- Mode 1: View Details -->
        <div v-if="!isEditing" class="space-y-5">
          <div class="flex flex-col sm:flex-row gap-5">
            <img 
              :src="selectedMovieDetail.poster_url" 
              class="w-40 aspect-[2/3] object-cover rounded-xl shadow-lg border border-gray-800 shrink-0 mx-auto sm:mx-0"
            />
            <div class="space-y-3 flex-grow text-xs">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-cinema-gold/20 text-cinema-gold border border-cinema-gold/30">
                  {{ selectedMovieDetail.age_rating || 'P' }}
                </span>
                <span class="text-gray-400">• Khởi chiếu: {{ formatDate(selectedMovieDetail.release_date) }}</span>
                <span class="text-cinema-crimson font-bold ml-auto flex items-center gap-1">
                  ★ {{ selectedMovieDetail.rating || selectedMovieDetail.vote_average || 0 }} ({{ selectedMovieDetail.review_count || 0 }} đánh giá)
                </span>
              </div>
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
              <div v-if="selectedMovieDetail.trailer_url">
                <span class="text-gray-500 font-bold uppercase">Trailer:</span>
                <a :href="selectedMovieDetail.trailer_url" target="_blank" class="text-cinema-crimson ml-2 hover:underline font-semibold">
                  Xem trên YouTube ↗
                </a>
              </div>
              <div>
                <span class="text-gray-500 font-bold uppercase">Tóm tắt nội dung:</span>
                <p class="text-gray-300 mt-1 leading-relaxed">{{ selectedMovieDetail.overview }}</p>
              </div>
            </div>
          </div>

          <!-- Cast / Actors List -->
          <div v-if="selectedMovieDetail.actors && selectedMovieDetail.actors.length > 0">
            <h4 class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Dàn Diễn Viên</h4>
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

        <!-- Mode 2: Edit Movie Form -->
        <form v-else @submit.prevent="handleUpdateMovie" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Tựa đề phim</label>
            <input 
              v-model="editForm.title" 
              type="text" 
              required
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Thời lượng (phút)</label>
              <input 
                v-model="editForm.duration" 
                type="number" 
                required
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>
            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Phân loại độ tuổi</label>
              <select 
                v-model="editForm.age_rating" 
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              >
                <option value="P">P (Phổ biến)</option>
                <option value="K">K (Khán giả dưới 13 tuổi có người lớn)</option>
                <option value="T13">T13 (Trên 13 tuổi)</option>
                <option value="T16">T16 (Trên 16 tuổi)</option>
                <option value="T18">T18 (Trên 18 tuổi)</option>
              </select>
            </div>
            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Ngày khởi chiếu</label>
              <input 
                v-model="editForm.release_date" 
                type="date" 
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>
          </div>

          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Trailer URL (YouTube)</label>
            <input 
              v-model="editForm.trailer_url" 
              type="url" 
              placeholder="https://www.youtube.com/watch?v=..."
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            />
          </div>

          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Tóm tắt nội dung</label>
            <textarea 
              v-model="editForm.overview" 
              rows="4"
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 pt-2 border-t border-gray-800">
            <button 
              type="button" 
              @click="isEditing = false"
              class="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:text-white font-bold"
            >
              Hủy
            </button>
            <button 
              type="submit"
              class="px-5 py-2 rounded-xl bg-cinema-gold text-cinema-950 font-bold hover:brightness-110"
            >
              Lưu Thay Đổi
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Movies List Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Tên Phim</th>
              <th class="py-3.5 px-4">Độ Tuổi</th>
              <th class="py-3.5 px-4">Thời Lượng</th>
              <th class="py-3.5 px-4">Khởi Chiếu</th>
              <th class="py-3.5 px-4">Đánh Giá</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
              <th class="py-3.5 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60">
            <tr v-for="m in movies" :key="m.id" class="hover:bg-gray-800/30 transition-colors">
              <td class="py-3 px-4 flex items-center gap-3">
                <img :src="m.poster_url" class="w-9 h-12 object-cover rounded shadow border border-gray-800 shrink-0" />
                <span class="font-bold text-white line-clamp-1 max-w-[200px]">{{ m.title }}</span>
              </td>
              <td class="py-3 px-4">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  {{ m.age_rating || 'P' }}
                </span>
              </td>
              <td class="py-3 px-4 text-gray-300">{{ m.duration }} phút</td>
              <td class="py-3 px-4 text-gray-400">{{ formatDate(m.release_date) }}</td>
              <td class="py-3 px-4 font-bold text-cinema-gold">
                ★ {{ m.rating || m.vote_average || 0 }} 
                <span class="text-[10px] text-gray-500 font-normal">({{ m.review_count || 0 }})</span>
              </td>
              <td class="py-3 px-4">
                <select 
                  :value="m.status" 
                  @change="handleStatusChange(m.id, $event.target.value)"
                  class="px-2 py-1 rounded-lg bg-cinema-950 border border-gray-700 text-gray-300 text-xs focus:outline-none focus:border-cinema-gold"
                >
                  <option value="Sắp chiếu">Sắp chiếu</option>
                  <option value="Đang chiếu">Đang chiếu</option>
                  <option value="Lưu trữ">Lưu trữ</option>
                </select>
              </td>
              <td class="py-3 px-4 text-right space-x-2">
                <button 
                  @click="openMovieDetail(m.id)"
                  class="px-3 py-1.5 rounded-lg bg-cinema-800 text-cinema-gold hover:bg-cinema-700 transition-all font-semibold"
                >
                  Chi Tiết
                </button>
                <button 
                  @click="handleDeleteMovie(m)"
                  class="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all font-semibold"
                  title="Xóa phim"
                >
                  <Trash2 class="w-3.5 h-3.5 inline" />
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
import { ref, reactive, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { Film, DownloadCloud, Loader2, Pencil, Trash2 } from 'lucide-vue-next'

const movies = ref([])
const tmdbId = ref('')
const searchQuery = ref('')
const statusFilter = ref('')
const showImportModal = ref(false)
const importLoading = ref(false)
const importMessage = ref('')
const selectedMovieDetail = ref(null)
const isEditing = ref(false)

const editForm = reactive({
  id: null,
  title: '',
  duration: 120,
  age_rating: 'P',
  overview: '',
  trailer_url: '',
  release_date: ''
})

const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : 'Chưa cập nhật'

const fetchMovies = async () => {
  try {
    const params = {}
    if (searchQuery.value) params.search = searchQuery.value
    if (statusFilter.value) params.status = statusFilter.value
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
    isEditing.value = false

    // Sync to editForm
    editForm.id = res.data.id
    editForm.title = res.data.title
    editForm.duration = res.data.duration
    editForm.age_rating = res.data.age_rating || 'P'
    editForm.overview = res.data.overview || ''
    editForm.trailer_url = res.data.trailer_url || ''
    editForm.release_date = res.data.release_date ? dayjs(res.data.release_date).format('YYYY-MM-DD') : ''
  } catch (err) {
    alert('Không thể tải chi tiết bộ phim này')
  }
}

const closeMovieDetail = () => {
  selectedMovieDetail.value = null
  isEditing.value = false
}

const handleUpdateMovie = async () => {
  try {
    await api.put(`/movies/${editForm.id}`, {
      title: editForm.title,
      duration: editForm.duration,
      age_rating: editForm.age_rating,
      overview: editForm.overview,
      trailer_url: editForm.trailer_url,
      release_date: editForm.release_date || null
    })
    alert('Cập nhật thông tin phim thành công!')
    isEditing.value = false
    openMovieDetail(editForm.id)
    fetchMovies()
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi cập nhật phim')
  }
}

const handleDeleteMovie = async (movie) => {
  if (!confirm(`Bạn có chắc chắn muốn xóa phim "${movie.title}"? Thao tác này không thể hoàn tác!`)) return
  try {
    const res = await api.delete(`/movies/${movie.id}`)
    alert(res.data.message)
    fetchMovies()
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể xóa phim này!')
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
    const res = await api.post('/movies/import', { tmdb_id: tmdbId.value })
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
