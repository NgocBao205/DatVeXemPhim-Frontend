<template>
  <div class="space-y-8 pb-12">
    <!-- Header -->
    <div ref="moviesHeaderRef" class="border-b border-gray-800 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4 scroll-mt-24">
      <div>
        <span class="text-xs font-bold uppercase tracking-widest text-cinema-crimson">Kho Phim Điện Ảnh CINEVIE</span>
        <h1 class="text-3xl font-black text-white flex items-center gap-2.5 mt-1">
          <Film class="w-7 h-7 text-cinema-gold" />
          Danh Sách Phim
        </h1>
      </div>

      <!-- 3 Tabs: Đang chiếu / Sắp chiếu / Phim yêu thích -->
      <div class="flex flex-wrap items-center gap-1.5 bg-cinema-900 p-1.5 rounded-2xl border border-gray-800 text-xs">
        <button
          @click="switchTab('Đang chiếu')"
          class="px-4 py-2 rounded-xl font-bold transition-all"
          :class="activeTab === 'Đang chiếu' ? 'bg-cinema-crimson text-white shadow-md' : 'text-gray-400 hover:text-white'"
        >
          Đang Chiếu ({{ nowShowingCount }})
        </button>
        <button
          @click="switchTab('Sắp chiếu')"
          class="px-4 py-2 rounded-xl font-bold transition-all"
          :class="activeTab === 'Sắp chiếu' ? 'bg-cinema-crimson text-white shadow-md' : 'text-gray-400 hover:text-white'"
        >
          Sắp Chiếu ({{ comingSoonCount }})
        </button>
        <button
          @click="switchTab('Yêu thích')"
          class="px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5"
          :class="activeTab === 'Yêu thích' ? 'bg-gradient-to-r from-rose-600 to-pink-500 text-white shadow-md' : 'text-gray-400 hover:text-white'"
        >
          <Heart class="w-3.5 h-3.5" :class="{'fill-white': activeTab === 'Yêu thích'}" />
          <span>Phim Yêu Thích</span>
        </button>
      </div>
    </div>

    <!-- Thanh Tìm Kiếm, Lọc & Sắp Xếp -->
    <div class="bg-cinema-900/70 border border-gray-800 rounded-2xl p-4 flex flex-wrap items-center gap-3 text-xs">
      <!-- Tìm theo tên phim hoặc diễn viên -->
      <div class="relative flex-grow min-w-[220px]">
        <input
          v-model="searchQuery"
          @input="currentPage = 1"
          type="text"
          placeholder="Tìm theo tên phim hoặc diễn viên..."
          class="w-full pl-9 pr-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold"
        />
        <Search class="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
      </div>

      <!-- Lọc Thể loại -->
      <select v-model="selectedGenre" @change="currentPage = 1" class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold">
        <option value="">Tất cả thể loại</option>
        <option v-for="g in availableGenres" :key="g" :value="g">{{ g }}</option>
      </select>

      <!-- Lọc Độ tuổi -->
      <select v-model="selectedAge" @change="currentPage = 1" class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold">
        <option value="">Mọi độ tuổi</option>
        <option value="P">P - Phổ biến</option>
        <option value="K">K - Dưới 13t có người lớn</option>
        <option value="T13">T13 - Trên 13 tuổi</option>
        <option value="T16">T16 - Trên 16 tuổi</option>
        <option value="T18">T18 - Trên 18 tuổi</option>
      </select>

      <!-- Sắp xếp -->
      <select v-model="sortBy" class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold">
        <option value="newest">Sắp xếp: Mới nhất</option>
        <option value="tmdb">Sắp xếp: Điểm TMDB</option>
        <option value="audience">Sắp xếp: Đánh giá khán giả</option>
      </select>
    </div>

    <!-- Tab Yêu thích khi chưa đăng nhập -->
    <div v-if="activeTab === 'Yêu thích' && !authStore.isAuthenticated" class="p-12 rounded-3xl bg-cinema-900 border border-gray-800 text-center space-y-4">
      <Heart class="w-12 h-12 text-gray-600 mx-auto" />
      <h3 class="text-lg font-bold text-white">Đăng nhập để xem Phim Yêu Thích</h3>
      <p class="text-xs text-gray-400 max-w-md mx-auto">Lưu lại những bộ phim bạn quan tâm để theo dõi lịch chiếu và đặt vé nhanh chóng.</p>
      <router-link
        to="/login?redirect=/movies"
        class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 transition-all shadow-lg"
      >
        Đăng Nhập Ngay
      </router-link>
    </div>

    <!-- Loading -->
    <div v-else-if="loading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
      <div v-for="i in 8" :key="i" class="animate-pulse space-y-3 bg-cinema-900 p-4 rounded-2xl border border-gray-800">
        <div class="w-full aspect-[2/3] bg-gray-800 rounded-xl"></div>
        <div class="h-4 bg-gray-800 rounded w-3/4"></div>
        <div class="h-3 bg-gray-800 rounded w-1/2"></div>
      </div>
    </div>

    <!-- Movie Grid -->
    <div v-else-if="paginatedMovies.length > 0" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
      <div
        v-for="movie in paginatedMovies"
        :key="movie.id"
        class="group flex flex-col bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-cinema-gold/40 hover:shadow-2xl transition-all duration-300"
      >
        <!-- Poster -->
        <div class="relative aspect-[2/3] overflow-hidden bg-cinema-950">
          <img
            :src="movie.poster_url || 'https://via.placeholder.com/500x750?text=No+Poster'"
            :alt="movie.title"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-cinema-950 via-transparent to-transparent opacity-80"></div>

          <div class="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-cinema-crimson text-white shadow-md">
            {{ movie.age_rating || 'P' }}
          </div>

          <div class="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] font-bold text-gray-200 border border-white/10 font-mono">
            {{ movie.duration || 120 }}'
          </div>

          <button
            @click.stop="handleToggleFavorite(movie.id)"
            :disabled="isToggling[movie.id]"
            class="absolute bottom-3 right-3 p-2 rounded-full bg-cinema-950/80 backdrop-blur-md border border-white/10 transition-all hover:scale-110 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            :class="isFavorited(movie.id) ? 'text-cinema-crimson' : 'text-gray-400 hover:text-white'"
            title="Thích phim này"
          >
            <Heart
              class="w-4 h-4"
              :class="{ 'fill-cinema-crimson text-cinema-crimson': isFavorited(movie.id), 'animate-pulse': isToggling[movie.id] }"
            />
          </button>
        </div>

        <!-- Info -->
        <div class="p-4 flex flex-col flex-grow justify-between gap-3 text-xs">
          <div>
            <div class="flex items-center justify-between text-[11px] text-gray-400 mb-1">
              <span class="text-amber-400 font-bold">★ {{ movie.vote_average || '0.0' }}</span>
              <span>{{ movie.release_date ? formatDate(movie.release_date) : 'Đang chiếu' }}</span>
            </div>
            <h3 class="font-bold text-sm text-white group-hover:text-cinema-gold transition-colors line-clamp-1" :title="movie.title">
              {{ movie.title }}
            </h3>
            <p class="text-[11px] text-gray-400 mt-1 line-clamp-1">
              {{ (movie.genres || ['Điện Ảnh']).join(', ') }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-1">
            <router-link
              :to="`/movie/${movie.id}`"
              class="py-2 px-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-gray-300 bg-cinema-950 hover:bg-gray-800 hover:text-white transition-all border border-gray-700"
            >
              Chi Tiết
            </router-link>
            <router-link
              v-if="movie.has_showtimes"
              :to="`/movie/${movie.id}#showtimes`"
              class="py-2 px-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md flex items-center justify-center gap-1"
            >
              <Ticket class="w-3 h-3" />
              Đặt Vé
            </router-link>
            <button
              v-else
              disabled
              class="py-2 px-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-gray-500 bg-gray-800/60 border border-gray-800 cursor-not-allowed"
            >
              Chưa có suất
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="p-12 rounded-3xl bg-cinema-900/50 border border-gray-800 text-center space-y-2">
      <Film class="w-10 h-10 text-gray-600 mx-auto" />
      <p class="text-sm font-bold text-gray-300">Không tìm thấy bộ phim nào phù hợp</p>
      <p class="text-xs text-gray-500">Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc thể loại/độ tuổi.</p>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="flex items-center justify-center gap-2 pt-4">
      <button
        @click="changePage(currentPage - 1)"
        :disabled="currentPage <= 1"
        class="px-3.5 py-2 rounded-xl bg-cinema-900 border border-gray-800 text-xs font-bold text-gray-300 hover:border-cinema-gold disabled:opacity-40"
      >
        Trang trước
      </button>
      <span class="text-xs font-mono text-gray-400 px-3">Trang {{ currentPage }} / {{ totalPages }}</span>
      <button
        @click="changePage(currentPage + 1)"
        :disabled="currentPage >= totalPages"
        class="px-3.5 py-2 rounded-xl bg-cinema-900 border border-gray-800 text-xs font-bold text-gray-300 hover:border-cinema-gold disabled:opacity-40"
      >
        Trang sau
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import { Film, Search, Heart, Ticket } from 'lucide-vue-next'
import dayjs from 'dayjs'

const authStore = useAuthStore()
const movies = ref([])
const favoriteMovieIds = ref([])
const isToggling = ref({})
const loading = ref(true)

const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''
const activeTab = ref('Đang chiếu')
const searchQuery = ref('')
const selectedGenre = ref('')
const selectedAge = ref('')
const sortBy = ref('newest')
const currentPage = ref(1)
const itemsPerPage = 12

const moviesHeaderRef = ref(null)

const changePage = async (page) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return
  currentPage.value = page
  await nextTick()
  moviesHeaderRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const nowShowingCount = computed(() => movies.value.filter(m => m.status === 'Đang chiếu').length)
const comingSoonCount = computed(() => movies.value.filter(m => m.status === 'Sắp chiếu').length)

const availableGenres = computed(() => {
  const set = new Set()
  movies.value.forEach(m => {
    if (Array.isArray(m.genres)) m.genres.forEach(g => set.add(g))
  })
  return Array.from(set).sort()
})

const filteredMovies = computed(() => {
  let list = movies.value

  if (activeTab.value === 'Yêu thích') {
    list = list.filter(m => favoriteMovieIds.value.includes(m.id))
  } else {
    list = list.filter(m => m.status === activeTab.value)
  }

  if (selectedGenre.value) {
    list = list.filter(m => Array.isArray(m.genres) && m.genres.includes(selectedGenre.value))
  }

  if (selectedAge.value) {
    list = list.filter(m => (m.age_rating || 'P') === selectedAge.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    list = list.filter(m => {
      const matchTitle = m.title?.toLowerCase().includes(q)
      const matchActors = Array.isArray(m.actors) && m.actors.some(a => a.toLowerCase().includes(q))
      return matchTitle || matchActors
    })
  }

  // Sort
  const sorted = [...list]
  if (sortBy.value === 'tmdb') {
    sorted.sort((a, b) => Number(b.vote_average || 0) - Number(a.vote_average || 0))
  } else if (sortBy.value === 'audience') {
    sorted.sort((a, b) => Number(b.user_rating || 0) - Number(a.user_rating || 0))
  } else {
    sorted.sort((a, b) => b.id - a.id)
  }

  return sorted
})

const totalPages = computed(() => Math.ceil(filteredMovies.value.length / itemsPerPage) || 1)
const paginatedMovies = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredMovies.value.slice(start, start + itemsPerPage)
})

const switchTab = (tab) => {
  activeTab.value = tab
  currentPage.value = 1
}

const isFavorited = (movieId) => favoriteMovieIds.value.includes(movieId)

const handleToggleFavorite = async (movieId) => {
  if (!authStore.isAuthenticated) {
    alert('Vui lòng đăng nhập để lưu phim vào danh sách yêu thích!')
    return
  }
  if (isToggling.value[movieId]) return

  isToggling.value[movieId] = true
  try {
    const res = await api.post(`/favorites/toggle/${movieId}`)
    if (res.data.is_favorite) {
      if (!favoriteMovieIds.value.includes(movieId)) favoriteMovieIds.value.push(movieId)
    } else {
      favoriteMovieIds.value = favoriteMovieIds.value.filter(id => id !== movieId)
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi thao tác yêu thích')
  } finally {
    isToggling.value[movieId] = false
  }
}

onMounted(async () => {
  try {
    const res = await api.get('/movies?all=true')
    movies.value = res.data?.data || res.data || []

    if (authStore.isAuthenticated) {
      const favRes = await api.get('/favorites')
      const favList = favRes.data?.data || favRes.data || []
      favoriteMovieIds.value = favList.map(f => f.movie_id)
    }
  } catch (err) {
    console.error('Lỗi tải danh sách phim:', err)
  } finally {
    loading.value = false
  }
})
</script>
