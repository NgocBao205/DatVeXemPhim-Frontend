<template>
  <div class="max-w-6xl mx-auto py-8 px-4 space-y-12">
    <!-- Loading State -->
    <div v-if="loading" class="animate-pulse space-y-8">
      <div class="h-96 bg-cinema-900 rounded-3xl"></div>
      <div class="h-32 bg-cinema-900 rounded-2xl"></div>
    </div>

    <template v-else-if="movie">
      <!-- Movie Banner & Backdrop Info -->
      <section class="relative overflow-hidden rounded-3xl bg-cinema-900/90 border border-gray-800 p-6 sm:p-8 lg:p-10 shadow-2xl backdrop-blur-xl">
        <div class="flex flex-col md:flex-row gap-8 items-start">
          <!-- Poster (md:w-72 => cao 432px, lg:w-80 => cao 480px) -->
          <div class="w-full md:w-72 lg:w-80 shrink-0 aspect-[2/3] rounded-2xl overflow-hidden bg-cinema-950 border border-gray-700/60 shadow-2xl">
            <img 
              :src="movie.poster_url || 'https://via.placeholder.com/500x750?text=No+Poster'" 
              :alt="movie.title"
              class="w-full h-full object-cover"
            />
          </div>

          <!-- Metadata: Tự động cuộn nếu cao vượt quá Poster -->
          <div class="flex-grow min-w-0 space-y-4 md:max-h-[432px] lg:max-h-[480px] md:overflow-y-auto md:pr-2 custom-scrollbar">
            <!-- Hàng 1: Trạng thái, Thời lượng & Ngày phát hành -->
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-1 rounded-md text-xs font-black uppercase tracking-wider bg-cinema-crimson text-white">
                {{ movie.status }}
              </span>
              <span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-800 text-gray-300 flex items-center gap-1">
                <Clock class="w-3.5 h-3.5 text-cinema-gold" />
                {{ movie.duration }} phút
              </span>
              <span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-800 text-gray-300 flex items-center gap-1.5">
                <Calendar class="w-3.5 h-3.5 text-cinema-gold" />
                Ra mắt: {{ movie.release_date ? formatDate(movie.release_date) : 'Đang cập nhật' }}
              </span>
            </div>

            <!-- Hàng 2: Danh sách thể loại phim -->
            <div v-if="movie.genres && movie.genres.length > 0" class="flex flex-wrap items-center gap-2">
              <span 
                v-for="genre in movie.genres" 
                :key="genre" 
                class="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20"
              >
                {{ genre }}
              </span>
            </div>

            <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {{ movie.title }}
            </h1>

            <!-- Đánh giá phim (TMDB & Khán giả tại rạp) -->
            <div class="flex flex-wrap items-center gap-3">
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cinema-950/90 border border-amber-500/30 text-xs">
                <Star class="w-4 h-4 text-amber-400 fill-amber-400" />
                <span class="font-black text-amber-400">
                  {{ movie.vote_average ? Number(movie.vote_average).toFixed(1) : '0.0' }}/10
                </span>
                <span class="text-gray-400 font-medium">Điểm TMDB</span>
              </div>

              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cinema-950/90 border border-cinema-crimson/30 text-xs">
                <Star class="w-4 h-4 text-cinema-crimson fill-cinema-crimson" />
                <template v-if="averageUserRating">
                  <span class="font-black text-white">{{ averageUserRating }}/5</span>
                  <span class="text-gray-400 font-medium">({{ totalReviewCount }} đánh giá tại rạp)</span>
                </template>
                <span v-else class="text-gray-400 font-medium">Chưa có đánh giá tại rạp</span>
              </div>
            </div>

            <!-- Nút Xem Trailer (Tự ẩn nếu phim chưa có trailer) -->
            <div v-if="trailerEmbedUrl">
              <button
                type="button"
                @click="showTrailerModal = true"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25"
              >
                <Play class="w-4 h-4 fill-white" />
                <span>Xem Trailer Chính Thức</span>
              </button>
            </div>

            <!-- Toàn bộ mô tả phim -->
            <p class="text-sm text-gray-300 leading-relaxed max-w-3xl">
              {{ movie.overview || 'Chưa có thông tin tóm tắt.' }}
            </p>

            <!-- Cast Section -->
            <div v-if="movie.actors && movie.actors.length > 0" class="pt-1">
              <h4 class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">Dàn Diễn Viên Chính</h4>
              <div class="flex flex-wrap gap-2.5">
                <div 
                  v-for="actor in movie.actors" 
                  :key="actor.id"
                  class="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-cinema-950/80 border border-gray-800 hover:border-gray-700 transition-colors"
                >
                  <img 
                    :src="actor.avatar_url || 'https://via.placeholder.com/100x100?text=Actor'" 
                    class="w-8 h-8 rounded-full object-cover border border-gray-700 shrink-0"
                  />
                  <div class="text-left min-w-0">
                    <div class="text-xs font-bold text-gray-200 truncate max-w-[115px]">{{ actor.name }}</div>
                    <div class="text-[10px] text-gray-400 truncate max-w-[115px]">{{ actor.character_name || 'Diễn viên' }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Showtime Selection Section -->
      <section id="showtimes" ref="showtimesSectionRef" class="space-y-6 scroll-mt-24">
        <div class="border-b border-gray-800 pb-4">
          <span class="text-xs font-bold uppercase tracking-wider text-cinema-gold">Chọn Rạp & Khung Giờ</span>
          <h2 class="text-2xl font-black text-white mt-1">Lịch Chiếu & Suất Chiếu</h2>
        </div>

        <div v-if="showtimes.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div 
            v-for="st in showtimes" 
            :key="st.id"
            class="p-5 rounded-2xl bg-cinema-900 border border-gray-800 hover:border-cinema-gold/60 transition-all flex flex-col justify-between gap-4 group"
          >
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-extrabold text-cinema-gold uppercase tracking-wider">{{ st.room_name }}</span>
                <span class="text-xs font-bold text-cinema-crimson">{{ formatPrice(st.base_price) }}</span>
              </div>
              <div class="text-lg font-black text-white group-hover:text-cinema-gold transition-colors">
                {{ formatTime(st.start_time) }}
              </div>
              <div class="text-xs text-gray-400 mt-1">
                Ngày: {{ formatDate(st.start_time) }}
              </div>
            </div>

            <router-link
              :to="`/booking/${st.id}`"
              class="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-center text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-crimson/20"
            >
              Chọn Ghế Suất Này
            </router-link>
          </div>
        </div>

        <div v-else class="text-center py-12 bg-cinema-900/40 rounded-2xl border border-gray-800">
          <Calendar class="w-10 h-10 text-gray-600 mx-auto mb-2" />
          <p class="text-sm text-gray-400 font-medium">Hiện tại chưa có suất chiếu nào sắp diễn ra cho bộ phim này.</p>
        </div>
      </section>

      <!-- Reviews Section with Spoiler Blur Shield -->
      <section class="space-y-6">
        <div class="border-b border-gray-800 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-3">
            <h2 class="text-2xl font-black text-white flex items-center gap-2.5">
              <MessageSquare class="w-6 h-6 text-cinema-crimson" />
              Đánh Giá & Bình Luận
            </h2>
            <span v-if="averageUserRating" class="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs font-bold text-amber-400">
              ★ {{ averageUserRating }}/5 ({{ totalReviewCount }} lượt)
            </span>
          </div>
          <span class="text-xs text-gray-400">Được bảo vệ bởi AI Spoiler Shield</span>
        </div>

        <!-- Add Review Form -->
        <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h4 class="text-sm font-bold text-white">Viết cảm nhận của bạn về phim</h4>
          <form @submit.prevent="handleSubmitReview" class="space-y-3">
            <div class="flex items-center gap-3">
              <span class="text-xs text-gray-400 font-medium">Đánh giá sao:</span>
              <div class="flex gap-1 text-cinema-gold">
                <button 
                  v-for="star in 5" 
                  :key="star" 
                  type="button" 
                  @click="newRating = star"
                  class="text-lg hover:scale-125 transition-transform"
                >
                  {{ star <= newRating ? '★' : '☆' }}
                </button>
              </div>
            </div>

            <textarea 
              v-model="newContent"
              required
              rows="3"
              placeholder="Chia sẻ cảm xúc của bạn (AI sẽ tự động lọc cảnh báo spoiler)..."
              class="w-full px-4 py-3 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cinema-crimson"
            ></textarea>

            <button
              type="submit"
              :disabled="submittingReview || !newContent.trim()"
              class="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-cinema-crimson hover:bg-cinema-crimsonHover active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Send class="w-3.5 h-3.5" />
              <span>{{ submittingReview ? 'AI đang duyệt...' : 'Gửi Đánh Giá' }}</span>
            </button>
          </form>
        </div>

        <!-- Reviews List -->
        <div class="space-y-3">
          <div 
            v-for="review in reviews" 
            :key="review.id"
            class="p-4 rounded-xl bg-cinema-900/70 border border-gray-800 space-y-2 relative"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="font-bold text-xs text-white">{{ review.user_name }}</span>
                <span class="text-[10px] text-gray-500">• {{ formatDate(review.created_at) }}</span>
              </div>
              <div class="text-xs text-cinema-gold">
                {{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}
              </div>
            </div>

            <!-- Review Content with Spoiler Shield Blur -->
            <div class="relative">
              <p 
                :class="{
                  'blur-sm select-none transition-all duration-300': review.is_spoiler && !review.revealed,
                  'text-xs text-gray-300 leading-relaxed': true
                }"
              >
                {{ review.content }}
              </p>

              <!-- Spoiler Overlay Warning -->
              <div 
                v-if="review.is_spoiler && !review.revealed" 
                class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg cursor-pointer"
                @click="review.revealed = true"
              >
                <span class="px-3 py-1 rounded-md bg-red-600/90 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-lg">
                  <EyeOff class="w-3.5 h-3.5" />
                  Cảnh báo Spoiler (Nhấn để xem)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Modal Trailer (Tách ra body để không dính margin của space-y-12) -->
      <Teleport to="body">
        <div
          v-if="showTrailerModal && trailerEmbedUrl"
          @click.self="showTrailerModal = false"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div class="relative w-full max-w-4xl bg-cinema-950 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
            <!-- Header Modal -->
            <div class="flex items-center justify-between px-5 py-3 bg-cinema-900 border-b border-gray-800">
              <span class="text-xs font-bold uppercase tracking-wider text-cinema-gold truncate pr-4">
                Trailer: {{ movie.title }}
              </span>
              <button
                type="button"
                @click="showTrailerModal = false"
                class="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <!-- Khung Video 16:9 -->
            <div class="relative w-full aspect-video bg-black">
              <iframe
                :src="trailerEmbedUrl"
                class="w-full h-full"
                title="YouTube video player"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
            </div>
          </div>
        </div>
      </Teleport>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import api from '../services/api'
import dayjs from 'dayjs'
import { 
  Clock, 
  Calendar, 
  MessageSquare, 
  Send, 
  EyeOff,
  Star,
  Play,
  X
} from 'lucide-vue-next'

const route = useRoute()

const movie = ref(null)
const showtimes = ref([])
const reviews = ref([])
const loading = ref(true)
const showtimesSectionRef = ref(null)
const showTrailerModal = ref(false)

const newRating = ref(5)
const newContent = ref('')
const submittingReview = ref(false)

const formatPrice = (val) => Number(val).toLocaleString('vi-VN') + ' đ'
const formatTime = (date) => dayjs(date).format('HH:mm')
const formatDate = (date) => dayjs(date).format('DD/MM/YYYY')

const trailerEmbedUrl = computed(() => {
  const url = movie.value?.trailer_url?.trim()
  if (!url) return null

  const regExp = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  const match = url.match(regExp)
  const videoId = match ? match[1] : (/^[a-zA-Z0-9_-]{11}$/.test(url) ? url : null)

  return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : null
})

const averageUserRating = computed(() => {
  if (movie.value?.user_rating && Number(movie.value.user_rating) > 0) {
    return Number(movie.value.user_rating).toFixed(1)
  }
  if (reviews.value.length > 0) {
    const sum = reviews.value.reduce((acc, r) => acc + Number(r.rating || 0), 0)
    return (sum / reviews.value.length).toFixed(1)
  }
  return null
})

const totalReviewCount = computed(() => {
  return movie.value?.review_count ?? reviews.value.length
})

const fetchData = async (id = route.params.id) => {
  showTrailerModal.value = false
  loading.value = true
  try {
    const [movieRes, stRes, revRes] = await Promise.all([
      api.get(`/movies/${id}`),
      api.get(`/showtimes/movie/${id}`),
      api.get(`/reviews/movie/${id}`)
    ])
    movie.value = movieRes.data
    showtimes.value = stRes.data
    reviews.value = revRes.data.map(r => ({ ...r, revealed: false }))
  } catch (err) {
    console.error('Lỗi lấy chi tiết phim:', err)
  } finally {
    loading.value = false
  }
}

const scrollToShowtimesIfNeeded = async () => {
  if (route.hash === '#showtimes') {
    await nextTick()
    setTimeout(() => {
      const target = showtimesSectionRef.value || document.getElementById('showtimes')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 120)
  }
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && showTrailerModal.value) {
    showTrailerModal.value = false
  }
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)
  await fetchData()
  await scrollToShowtimesIfNeeded()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

watch(() => route.params.id, async (newId) => {
  if (newId) {
    await fetchData(newId)
    await scrollToShowtimesIfNeeded()
  }
})

const handleSubmitReview = async () => {
  const currentMovieId = route.params.id
  submittingReview.value = true
  try {
    const res = await api.post('/reviews', {
      movie_id: currentMovieId,
      content: newContent.value,
      rating: newRating.value
    })
    alert(res.data.message)
    newContent.value = ''
    newRating.value = 5
    // Tải lại danh sách đánh giá và điểm trung bình mới nhất của phim
    const [revRes, movieRes] = await Promise.all([
      api.get(`/reviews/movie/${currentMovieId}`),
      api.get(`/movies/${currentMovieId}`)
    ])
    reviews.value = revRes.data.map(r => ({ ...r, revealed: false }))
    movie.value = movieRes.data
  } catch (err) {
    alert(err.response?.data?.message || 'Vui lòng đăng nhập để bình luận!')
  } finally {
    submittingReview.value = false
  }
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.25);
  border-radius: 9999px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.45);
}
</style>