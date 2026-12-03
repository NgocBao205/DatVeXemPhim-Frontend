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

      <!-- Reviews Section with Purchase Verification & Edit Mode -->
      <section class="space-y-6">
        <div class="border-b border-gray-800 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-3">
            <h2 class="text-2xl font-black text-white flex items-center gap-2.5">
              <MessageSquare class="w-6 h-6 text-cinema-crimson" />
              Đánh Giá Từ Khán Giả
            </h2>
            <span v-if="averageUserRating" class="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs font-bold text-amber-400">
              ★ {{ averageUserRating }}/5 ({{ totalReviewCount }} lượt)
            </span>
          </div>
          <span class="text-xs text-gray-400">Chỉ khán giả đã mua vé mới có thể đánh giá • AI Toxic & Spoiler Shield</span>
        </div>

        <!-- TRƯỜNG HỢP 1: Chưa đăng nhập -->
        <div v-if="!authStore.isAuthenticated" class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 text-center space-y-3">
          <p class="text-xs text-gray-300">Đăng nhập bằng tài khoản đã mua vé để gửi đánh giá cho bộ phim này.</p>
          <router-link
            :to="`/login?redirect=/movie/${movie.id}`"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-cinema-crimson hover:bg-cinema-crimsonHover transition-all"
          >
            Đăng Nhập Ngay
          </router-link>
        </div>

        <!-- TRƯỜNG HỢP 2: Đã đăng nhập nhưng CHƯA MUA VÉ -->
        <div v-else-if="!canReview" class="bg-cinema-900/80 border border-amber-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="space-y-1 text-center sm:text-left">
            <h4 class="text-sm font-bold text-amber-400 flex items-center justify-center sm:justify-start gap-2">
              <Ticket class="w-4 h-4" />
              Bạn chưa mua vé xem phim này
            </h4>
            <p class="text-xs text-gray-400">
              Để đảm bảo tính khách quan, chỉ tài khoản đã mua vé xem phim <b class="text-white">{{ movie.title }}</b> mới có thể viết đánh giá.
            </p>
          </div>
          <button
            v-if="showtimes.length > 0"
            type="button"
            @click="scrollToShowtimes"
            class="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 transition-all shrink-0"
          >
            Đặt Vé Ngay
          </button>
        </div>

        <!-- TRƯỜNG HỢP 3: Đã mua vé -> Được phép đánh giá 1 lần & Chỉnh sửa -->
        <div v-else class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <!-- Nếu đã đánh giá và KHÔNG ở chế độ chỉnh sửa -> Hiển thị thẻ đánh giá của bạn + nút Sửa -->
          <div v-if="userExistingReview && !isEditingReview" class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  ✓ Đánh giá của bạn
                </span>
                <span class="text-xs text-cinema-gold font-bold">
                  {{ '★'.repeat(userExistingReview.rating) }}{{ '☆'.repeat(5 - userExistingReview.rating) }}
                </span>
              </div>

              <button
                type="button"
                @click="startEditReview"
                class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cinema-800 hover:bg-gray-700 text-cinema-gold border border-gray-700 transition-all flex items-center gap-1.5"
              >
                <Pencil class="w-3.5 h-3.5" />
                <span>Chỉnh Sửa Đánh Giá</span>
              </button>
            </div>

            <p class="text-xs text-gray-200 leading-relaxed bg-cinema-950/70 p-3.5 rounded-xl border border-gray-800">
              {{ userExistingReview.content }}
            </p>
          </div>

          <!-- Form Tạo mới HOẶC Chỉnh sửa đánh giá -->
          <form v-else @submit.prevent="handleSubmitReview" class="space-y-3">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-bold text-white">
                {{ isEditingReview ? 'Chỉnh sửa đánh giá của bạn' : 'Viết cảm nhận của bạn về phim' }}
              </h4>
              <span class="text-[11px] text-emerald-400 font-semibold">✓ Đã xác thực mua vé</span>
            </div>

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
              @input="reviewError = ''"
              required
              rows="3"
              placeholder="Chia sẻ cảm xúc của bạn (AI tự động chặn ngôn từ toxic và làm mờ spoiler)..."
              class="w-full px-4 py-3 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cinema-crimson"
            ></textarea>

            <p v-if="reviewError" class="text-xs text-red-400 bg-red-500/10 border border-red-500/30 px-3.5 py-2 rounded-xl">
              {{ reviewError }}
            </p>

            <div class="flex items-center gap-2.5">
              <button
                type="submit"
                :disabled="submittingReview || !newContent.trim()"
                class="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-cinema-crimson hover:bg-cinema-crimsonHover active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <Send class="w-3.5 h-3.5" />
                <span>{{ submittingReview ? 'AI đang duyệt...' : (isEditingReview ? 'Lưu Chỉnh Sửa' : 'Gửi Đánh Giá') }}</span>
              </button>

              <button
                v-if="isEditingReview"
                type="button"
                @click="cancelEditReview"
                class="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-300 bg-gray-800 hover:bg-gray-700 transition-all"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>

        <!-- Reviews List -->
        <div class="space-y-3">
          <div v-if="reviews.length === 0" class="text-center py-8 text-xs text-gray-500 bg-cinema-900/40 rounded-xl border border-gray-800">
            Chưa có đánh giá nào cho bộ phim này.
          </div>

          <div 
            v-for="review in reviews" 
            :key="review.id"
            class="p-4 rounded-xl bg-cinema-900/70 border space-y-3 relative"
            :class="review.user_id === authStore.user?.id ? 'border-cinema-gold/40' : 'border-gray-800'"
          >
            <!-- Header bài đánh giá -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-bold text-xs text-white">{{ review.user_name }}</span>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Đã mua vé
                </span>
                <span class="text-[10px] text-gray-500">
                  • {{ formatDate(review.updated_at || review.created_at) }}
                  <span v-if="review.updated_at && review.updated_at !== review.created_at" class="italic">(đã chỉnh sửa)</span>
                </span>
              </div>
              <div class="text-xs text-cinema-gold">
                {{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}
              </div>
            </div>

            <!-- Nội dung bài đánh giá với Spoiler Shield -->
            <div class="relative">
              <p 
                :class="{
                  'blur-sm select-none transition-all duration-300': review.is_spoiler && !review.revealed,
                  'text-xs text-gray-300 leading-relaxed': true
                }"
              >
                {{ review.content }}
              </p>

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

            <!-- Thanh mở rộng thảo luận dưới bài đánh giá -->
            <div class="pt-2 border-t border-gray-800/80 flex items-center justify-between">
              <button
                type="button"
                @click="toggleComments(review)"
                class="text-xs font-semibold text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle class="w-3.5 h-3.5 text-cinema-crimson" />
                <span>
                  {{ review.showComments ? 'Ẩn thảo luận' : 'Thảo luận' }}
                  ({{ review.comment_count || 0 }})
                </span>
              </button>
            </div>

            <!-- Khu vực Thảo luận & Trả lời lồng nhau (mở khi bấm nút Thảo luận) -->
            <div v-if="review.showComments" class="pt-2 space-y-3">
              <!-- Ô viết bình luận mới vào bài đánh giá này -->
              <template v-if="authStore.isAuthenticated">
                <form @submit.prevent="handleAddComment(review)" class="flex items-center gap-2">
                  <input
                    v-model="review.newCommentText"
                    @input="review.commentError = ''"
                    type="text"
                    required
                    placeholder="Viết bình luận thảo luận (AI tự động chặn toxic & lọc spoiler)..."
                    class="flex-1 px-3.5 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-crimson"
                  />
                  <button
                    type="submit"
                    :disabled="review.submittingComment || !review.newCommentText?.trim()"
                    class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-cinema-crimson hover:bg-cinema-crimsonHover disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <Send class="w-3 h-3" />
                    <span>{{ review.submittingComment ? 'AI duyệt...' : 'Bình luận' }}</span>
                  </button>
                </form>

                <p v-if="review.commentError" class="text-[11px] text-red-400 bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-lg">
                  {{ review.commentError }}
                </p>
              </template>

              <p v-else class="text-[11px] text-gray-500 italic">
                <router-link :to="`/login?redirect=/movie/${movie.id}`" class="text-cinema-gold hover:underline">Đăng nhập</router-link>
                để tham gia thảo luận.
              </p>

              <!-- Danh sách cây bình luận -->
              <div v-if="review.loadingComments" class="text-center py-3 text-xs text-gray-500">
                Đang tải thảo luận...
              </div>
              <div v-else-if="!review.comments || review.comments.length === 0" class="text-xs text-gray-500 py-1">
                Chưa có bình luận nào. Hãy là người đầu tiên thảo luận!
              </div>
              <div v-else class="space-y-2.5">
                <ReviewCommentItem
                  v-for="comment in review.comments"
                  :key="comment.id"
                  :comment="comment"
                  :review-id="review.id"
                  :depth="0"
                  @reply-submitted="loadReviewComments(review)"
                  @delete-comment="handleDeleteComment(review, $event)"
                />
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
import { useAuthStore } from '../stores/auth'
import ReviewCommentItem from '../components/ReviewCommentItem.vue'
import { 
  Clock, 
  Calendar, 
  MessageSquare, 
  MessageCircle,
  Send, 
  EyeOff,
  Star,
  Play,
  X,
  Ticket,
  Pencil
} from 'lucide-vue-next'

const route = useRoute()

const movie = ref(null)
const showtimes = ref([])
const reviews = ref([])
const loading = ref(true)
const showtimesSectionRef = ref(null)
const showTrailerModal = ref(false)
const authStore = useAuthStore()

const newRating = ref(5)
const newContent = ref('')
const submittingReview = ref(false)
const reviewError = ref('')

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

const canReview = ref(false)
const userExistingReview = ref(null)
const isEditingReview = ref(false)

// Chuẩn hóa object review kèm state thảo luận
const mapReviewItem = (r) => ({
  ...r,
  revealed: false,
  showComments: false,
  loadingComments: false,
  comments: [],
  newCommentText: '',
  commentError: '',
  submittingComment: false
})

// Đếm tổng số node trong cây bình luận để cập nhật badge chính xác
const countTotalComments = (nodes) => {
  if (!Array.isArray(nodes)) return 0
  return nodes.reduce((sum, node) => sum + 1 + countTotalComments(node.replies), 0)
}

const loadReviewComments = async (review) => {
  review.loadingComments = true
  try {
    const res = await api.get(`/reviews/${review.id}/comments`)
    review.comments = res.data
    review.comment_count = countTotalComments(res.data)
  } catch (err) {
    console.error('Lỗi tải bình luận:', err)
  } finally {
    review.loadingComments = false
  }
}

const toggleComments = async (review) => {
  review.showComments = !review.showComments
  if (review.showComments && review.comments.length === 0) {
    await loadReviewComments(review)
  }
}

const handleAddComment = async (review) => {
  if (!review.newCommentText?.trim()) return
  review.submittingComment = true
  review.commentError = ''
  try {
    await api.post(`/reviews/${review.id}/comments`, {
      content: review.newCommentText.trim(),
      parent_id: null
    })
    review.newCommentText = ''
    await loadReviewComments(review)
  } catch (err) {
    review.commentError = err.response?.data?.message || 'Không thể gửi bình luận!'
  } finally {
    review.submittingComment = false
  }
}

const handleDeleteComment = async (review, commentId) => {
  if (!confirm('Bạn có chắc muốn xóa bình luận này (và các trả lời bên trong)?')) return
  try {
    await api.delete(`/reviews/comments/${commentId}`)
    await loadReviewComments(review)
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể xóa bình luận!')
  }
}

const fetchEligibility = async (id = route.params.id) => {
  if (!authStore.isAuthenticated) {
    canReview.value = false
    userExistingReview.value = null
    isEditingReview.value = false
    return
  }
  try {
    const res = await api.get(`/reviews/eligibility/${id}`)
    canReview.value = Boolean(res.data?.can_review)
    userExistingReview.value = res.data?.existing_review || null
  } catch (err) {
    console.error('Lỗi kiểm tra điều kiện đánh giá:', err)
    canReview.value = false
    userExistingReview.value = null
  }
}

const startEditReview = () => {
  if (!userExistingReview.value) return
  reviewError.value = ''
  newRating.value = userExistingReview.value.rating
  newContent.value = userExistingReview.value.content
  isEditingReview.value = true
}

const cancelEditReview = () => {
  isEditingReview.value = false
  reviewError.value = ''
  newRating.value = 5
  newContent.value = ''
}

const scrollToShowtimes = () => {
  const target = showtimesSectionRef.value || document.getElementById('showtimes')
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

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
  isEditingReview.value = false
  loading.value = true
  try {
    const [movieRes, stRes, revRes] = await Promise.all([
      api.get(`/movies/${id}`),
      api.get(`/showtimes/movie/${id}`),
      api.get(`/reviews/movie/${id}`),
      fetchEligibility(id)
    ])
    movie.value = movieRes.data
    showtimes.value = stRes.data
    reviews.value = revRes.data.map(mapReviewItem)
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

watch(() => authStore.isAuthenticated, async () => {
  await fetchEligibility(route.params.id)
})

const handleSubmitReview = async () => {
  const currentMovieId = route.params.id
  submittingReview.value = true
  reviewError.value = ''
  try {
    const res = await api.post('/reviews', {
      movie_id: currentMovieId,
      content: newContent.value,
      rating: newRating.value
    })
    alert(res.data.message)
    newContent.value = ''
    newRating.value = 5
    isEditingReview.value = false

    const [revRes, movieRes] = await Promise.all([
      api.get(`/reviews/movie/${currentMovieId}`),
      api.get(`/movies/${currentMovieId}`),
      fetchEligibility(currentMovieId)
    ])
    reviews.value = revRes.data.map(mapReviewItem)
    movie.value = movieRes.data
  } catch (err) {
    reviewError.value = err.response?.data?.message || 'Không thể gửi đánh giá!'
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