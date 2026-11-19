<template>
  <div class="space-y-16 pb-12">
    <!-- Hero Banner with Cinematic Glow -->
    <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cinema-900 via-cinema-850 to-cinema-950 border border-gray-800/80 p-8 sm:p-12 lg:p-16 shadow-2xl">
      <!-- Glow ambient background -->
      <div class="absolute -top-24 -right-24 w-96 h-96 bg-cinema-crimson/20 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute -bottom-24 -left-24 w-96 h-96 bg-cinema-gold/15 rounded-full blur-3xl pointer-events-none"></div>

      <div class="relative z-10 max-w-2xl">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cinema-crimson/15 border border-cinema-crimson/30 text-cinema-crimson text-xs font-bold tracking-wider uppercase mb-4">
          <Sparkles class="w-3.5 h-3.5" />
          Rạp Phim Thế Hệ Mới
        </div>
        <h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight mb-4">
          Trải Nghiệm Điện Ảnh <span class="bg-gradient-to-r from-cinema-gold to-amber-200 bg-clip-text text-transparent">Đỉnh Cao</span>
        </h1>
        <p class="text-base sm:text-lg text-gray-300 mb-8 leading-relaxed">
          Đặt vé xem phim trực tuyến siêu tốc, giữ ghế theo thời gian thực không lo trùng lặp, tư vấn tận tâm với Trợ lý ảo AI.
        </p>

        <div class="flex flex-wrap items-center gap-4">
          <a
            href="#now-showing"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cinema-crimson to-cinema-crimsonHover shadow-lg shadow-cinema-crimson/30 hover:scale-105 active:scale-95 transition-all"
          >
            <Ticket class="w-4 h-4" />
            Đặt Vé Xem Ngay
          </a>
          <a
            href="#features"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-gray-300 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 hover:text-white transition-all"
          >
            Khám Phá Công Nghệ
          </a>
        </div>
      </div>
    </section>

    <!-- Now Showing Section -->
    <section id="now-showing" class="space-y-6">
      <div class="flex items-end justify-between border-b border-gray-800 pb-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest text-cinema-crimson">Danh sách phim hot</span>
          <h2 class="text-2xl font-black text-white flex items-center gap-2 mt-1">
            <Film class="w-6 h-6 text-cinema-gold" />
            Phim Đang Chiếu
          </h2>
        </div>
        <div class="text-xs text-gray-400">
          Tổng số: <span class="font-bold text-white">{{ movies.length }}</span> bộ phim
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        <div v-for="i in 4" :key="i" class="animate-pulse space-y-3 bg-cinema-900 p-4 rounded-2xl border border-gray-800">
          <div class="w-full aspect-[2/3] bg-gray-800 rounded-xl"></div>
          <div class="h-4 bg-gray-800 rounded w-3/4"></div>
          <div class="h-3 bg-gray-800 rounded w-1/2"></div>
        </div>
      </div>

      <!-- Movies Grid -->
      <div v-else-if="movies.length > 0" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        <div
          v-for="movie in movies"
          :key="movie.id"
          class="group flex flex-col bg-cinema-900/80 border border-gray-800/80 rounded-2xl overflow-hidden hover:border-cinema-gold/40 hover:shadow-xl hover:shadow-black/60 transition-all duration-300"
        >
          <!-- Movie Poster -->
          <div class="relative aspect-[2/3] overflow-hidden bg-cinema-950">
            <img
              :src="movie.poster_url || 'https://via.placeholder.com/500x750?text=No+Poster'"
              :alt="movie.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-cinema-950 via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity"></div>
            
            <!-- Duration Badge -->
            <div class="absolute top-3 right-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-bold text-gray-200 flex items-center gap-1">
              <Clock class="w-3 h-3 text-cinema-gold" />
              {{ movie.duration || 120 }}'
            </div>

            <!-- Status Badge -->
            <div class="absolute top-3 left-3 px-2 py-1 rounded-md bg-cinema-crimson/90 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
              {{ movie.status || 'Đang chiếu' }}
            </div>
          </div>

          <!-- Card Content -->
          <div class="p-4 flex flex-col flex-grow justify-between gap-3">
            <div>
              <h3 class="font-bold text-base text-white group-hover:text-cinema-gold transition-colors line-clamp-1">
                {{ movie.title }}
              </h3>
              <p class="text-xs text-gray-400 mt-1 line-clamp-2">
                {{ movie.overview || 'Bộ phim chiếu rạp bom tấn đang thu hút đông đảo khán giả đón xem.' }}
              </p>
            </div>

            <!-- Buttons -->
            <div class="grid grid-cols-2 gap-2">
              <router-link
                :to="`/movie/${movie.id}`"
                class="py-2.5 px-3 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-gray-300 bg-gray-800 hover:bg-gray-700 hover:text-white transition-all flex items-center justify-center gap-1 border border-gray-700"
              >
                Chi Tiết
              </router-link>
              <router-link
                :to="`/movie/${movie.id}`"
                class="py-2.5 px-3 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-crimson/20 flex items-center justify-center gap-1"
              >
                <Ticket class="w-3.5 h-3.5" />
                Đặt Vé
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-16 bg-cinema-900/50 rounded-2xl border border-gray-800">
        <Film class="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <h3 class="text-base font-bold text-gray-300">Chưa có phim nào trong rạp</h3>
        <p class="text-sm text-gray-500 mt-1">Quản trị viên có thể nhập phim từ cổng Admin TMDB</p>
      </div>
    </section>

    <!-- Key Technical Highlights Section (Features) -->
    <section id="features" class="space-y-6 pt-6">
      <div class="border-b border-gray-800 pb-4">
        <span class="text-xs font-bold uppercase tracking-widest text-cinema-gold">Công nghệ nền tảng</span>
        <h2 class="text-2xl font-black text-white mt-1">Đột Phá Kỹ Thuật Dự Án</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 rounded-2xl bg-cinema-900/60 border border-gray-800/80 space-y-3">
          <div class="w-10 h-10 rounded-xl bg-red-500/10 text-cinema-crimson flex items-center justify-center font-bold">
            <Zap class="w-5 h-5" />
          </div>
          <h3 class="font-bold text-white text-base">Redis Lock Chống Tranh Ghế</h3>
          <p class="text-xs text-gray-400 leading-relaxed">
            Áp dụng khóa nguyên tử SET NX với TTL 5 phút trên Upstash Redis kết hợp WebSockets, giải quyết triệt để bài toán Race Condition khi nhiều khách cùng chọn 1 ghế.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-cinema-900/60 border border-gray-800/80 space-y-3">
          <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-cinema-gold flex items-center justify-center font-bold">
            <Bot class="w-5 h-5" />
          </div>
          <h3 class="font-bold text-white text-base">Trợ Lý AI & Spoiler Shield</h3>
          <p class="text-xs text-gray-400 leading-relaxed">
            AI Microservice sử dụng Groq SDK phản hồi nhanh dưới 1 giây, hỗ trợ giải đáp chính sách rạp và tự động gắn cờ làm mờ các bình luận chứa spoiler.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-cinema-900/60 border border-gray-800/80 space-y-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
            <ShieldCheck class="w-5 h-5" />
          </div>
          <h3 class="font-bold text-white text-base">Zero Trust & HMAC Security</h3>
          <p class="text-xs text-gray-400 leading-relaxed">
            Tính toán giá vé tuyệt đối từ Database phía Backend, xác thực chữ ký số HMAC SHA-256 từ cổng thanh toán, chống gian lận và rò rỉ giá vé.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { 
  Sparkles, 
  Ticket, 
  Film, 
  Clock, 
  Zap, 
  Bot, 
  ShieldCheck 
} from 'lucide-vue-next'

const movies = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await api.get('/movies')
    movies.value = res.data
  } catch (error) {
    console.error('Lỗi lấy danh sách phim:', error)
  } finally {
    loading.value = false
  }
})
</script>
