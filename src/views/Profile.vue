<template>
  <div class="max-w-4xl mx-auto space-y-8 py-6">
    <!-- Header -->
    <div class="border-b border-gray-800 pb-4">
      <span class="text-xs font-bold uppercase tracking-widest text-cinema-gold">Hồ Sơ Thành Viên</span>
      <h1 class="text-2xl font-black text-white flex items-center gap-2 mt-1">
        <UserCircle class="w-6 h-6 text-cinema-crimson" />
        Thông Tin Cá Nhân & Điểm Tích Lũy
      </h1>
    </div>

    <!-- Profile Overview Card -->
    <div class="p-6 sm:p-8 rounded-3xl bg-cinema-900 border border-gray-800 shadow-2xl flex flex-col sm:flex-row items-center sm:items-start gap-6">
      <!-- Avatar with initials or photo -->
      <div class="w-24 h-24 rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold p-1 shadow-xl shrink-0">
        <div class="w-full h-full rounded-2xl bg-cinema-950 flex items-center justify-center overflow-hidden">
          <img v-if="user.avatar_url" :src="user.avatar_url" class="w-full h-full object-cover" />
          <span v-else class="text-3xl font-black text-cinema-gold uppercase">
            {{ (user.full_name || 'U').charAt(0) }}
          </span>
        </div>
      </div>

      <!-- Info Details -->
      <div class="flex-grow space-y-3 text-center sm:text-left">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 class="text-xl font-black text-white">{{ user.full_name }}</h2>
            <p class="text-xs text-gray-400 font-mono">{{ user.email }}</p>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider self-center sm:self-auto"
            :class="{
              'bg-amber-500/10 text-amber-400 border border-amber-500/30': user.role === 'Admin',
              'bg-blue-500/10 text-blue-400 border border-blue-500/30': user.role === 'Staff',
              'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30': user.role === 'Customer'
            }"
          >
            Hạng: {{ user.role || 'Customer' }}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
          <div class="p-3 rounded-xl bg-cinema-950 border border-gray-800">
            <span class="text-gray-500 font-bold uppercase text-[10px] block">Số điện thoại</span>
            <span class="font-mono text-white text-sm">{{ user.phone || 'Chưa cập nhật' }}</span>
          </div>

          <div class="p-3 rounded-xl bg-cinema-950 border border-gray-800">
            <span class="text-gray-500 font-bold uppercase text-[10px] block">Ngày sinh</span>
            <span class="font-mono text-white text-sm">{{ formatDate(user.date_of_birth) || 'Chưa cập nhật' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Loyalty Rewards Points Banner -->
    <div class="p-6 rounded-2xl bg-gradient-to-r from-cinema-900 via-cinema-850 to-cinema-900 border border-gray-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-cinema-gold/10 text-cinema-gold flex items-center justify-center font-bold shrink-0">
          <Award class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs text-gray-400 uppercase font-bold tracking-wider">Điểm Thành Viên Tích Lũy</div>
          <div class="text-2xl font-black text-cinema-gold font-mono">
            {{ Number(user.loyalty_points || 0).toLocaleString('vi-VN') }} <span class="text-sm font-normal text-gray-400">Điểm</span>
          </div>
        </div>
      </div>

      <router-link
        to="/my-tickets"
        class="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-cinema-800 hover:bg-cinema-700 transition-all border border-gray-700 flex items-center gap-2"
      >
        <Ticket class="w-4 h-4 text-cinema-gold" />
        Xem Vé Đã Mua
      </router-link>
    </div>

    <!-- Quick Navigation Shortcuts -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
      <router-link 
        to="/" 
        class="p-4 rounded-xl bg-cinema-900 border border-gray-800 hover:border-cinema-gold/40 text-gray-300 hover:text-white transition-all flex items-center justify-between"
      >
        <span>Đặt Vé Xem Phim Mới</span>
        <ArrowRight class="w-4 h-4 text-cinema-gold" />
      </router-link>

      <router-link 
        to="/my-tickets" 
        class="p-4 rounded-xl bg-cinema-900 border border-gray-800 hover:border-cinema-gold/40 text-gray-300 hover:text-white transition-all flex items-center justify-between"
      >
        <span>Lịch Sử Giao Dịch Vé</span>
        <ArrowRight class="w-4 h-4 text-cinema-gold" />
      </router-link>

      <router-link 
        to="/contact" 
        class="p-4 rounded-xl bg-cinema-900 border border-gray-800 hover:border-cinema-gold/40 text-gray-300 hover:text-white transition-all flex items-center justify-between"
      >
        <span>Trung Tâm Hỗ Trợ Rạp</span>
        <ArrowRight class="w-4 h-4 text-cinema-gold" />
      </router-link>
    </div>

    <!-- DANH SÁCH PHIM YÊU THÍCH (FAVORITE MOVIES) -->
    <div class="space-y-4 pt-4 border-t border-gray-800">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-black text-white flex items-center gap-2">
            <Heart class="w-5 h-5 text-rose-500 fill-rose-500" />
            Phim Yêu Thích Của Bạn
          </h3>
          <p class="text-xs text-gray-400 mt-0.5">Những bộ phim bạn đã thả tim để theo dõi lịch chiếu và đặt vé nhanh chóng.</p>
        </div>
        <span class="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-rose-500/10 text-rose-400 border border-rose-500/30">
          {{ favorites.length }} Phim
        </span>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loadingFavorites" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="h-64 rounded-2xl bg-cinema-900 animate-pulse border border-gray-800"></div>
      </div>

      <!-- Empty state -->
      <div v-else-if="favorites.length === 0" class="p-8 rounded-2xl bg-cinema-900 border border-gray-800 text-center space-y-3">
        <Heart class="w-10 h-10 text-gray-600 mx-auto" />
        <p class="text-sm text-gray-400">Bạn chưa lưu bộ phim nào vào danh sách yêu thích.</p>
        <router-link to="/" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-cinema-gold border border-cinema-gold/30 hover:bg-cinema-gold/10 transition-all">
          Khám phá danh sách phim ngay
        </router-link>
      </div>

      <!-- Favorites Grid -->
      <div v-else class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div 
          v-for="movie in favorites" 
          :key="movie.movie_id"
          class="group rounded-2xl bg-cinema-900 border border-gray-800 hover:border-gray-700 overflow-hidden shadow-lg flex flex-col justify-between transition-all"
        >
          <div class="relative aspect-[2/3] bg-cinema-950 overflow-hidden">
            <img 
              :src="movie.poster_url || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=400'" 
              :alt="movie.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <button
              @click="removeFavorite(movie.movie_id)"
              title="Bỏ thích phim này"
              class="absolute top-2.5 right-2.5 p-2 rounded-full bg-cinema-950/80 backdrop-blur-md text-rose-500 hover:text-white hover:bg-rose-600 transition-all shadow-md"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
            <div class="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-cinema-950/90 text-cinema-gold backdrop-blur-md">
              ★ {{ movie.rating || 'N/A' }}
            </div>
          </div>

          <div class="p-3.5 space-y-2 flex-grow flex flex-col justify-between">
            <div>
              <h4 class="font-bold text-white text-xs line-clamp-1 group-hover:text-cinema-gold transition-colors">{{ movie.title }}</h4>
              <p class="text-[11px] text-gray-400 mt-0.5">{{ movie.duration }} phút • {{ movie.genre || 'Điện ảnh' }}</p>
            </div>

            <router-link 
              :to="'/movie/' + movie.movie_id"
              class="w-full mt-2 py-1.5 rounded-lg text-center font-bold text-[11px] uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 transition-all block shadow-sm"
            >
              Đặt Vé Ngay
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import dayjs from 'dayjs'
import { UserCircle, Award, Ticket, ArrowRight, Heart, Trash2 } from 'lucide-vue-next'
import api from '../services/api'

const authStore = useAuthStore()
const user = computed(() => authStore.user || {})

const favorites = ref([])
const loadingFavorites = ref(false)

const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''

const loadFavorites = async () => {
  if (!authStore.user) return
  loadingFavorites.value = true
  try {
    const res = await api.get('/favorites')
    favorites.value = res.data?.data || res.data || []
  } catch (err) {
    console.error('Lỗi tải danh sách yêu thích:', err)
  } finally {
    loadingFavorites.value = false
  }
}

const removeFavorite = async (movieId) => {
  try {
    await api.post(`/favorites/toggle/${movieId}`)
    favorites.value = favorites.value.filter(m => m.movie_id !== movieId)
  } catch (err) {
    console.error('Lỗi hủy yêu thích phim:', err)
  }
}

onMounted(() => {
  loadFavorites()
})
</script>
