<template>
  <div class="min-h-screen bg-cinema-950 text-gray-100 flex items-center justify-center p-4 relative overflow-hidden">
    <!-- Ambient Glow -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cinema-crimson/15 rounded-full blur-3xl"></div>
      <div class="absolute bottom-1/4 right-1/3 w-72 h-72 bg-cinema-gold/10 rounded-full blur-3xl"></div>
    </div>

    <div class="relative z-10 max-w-lg w-full bg-cinema-900/90 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-2xl">
      <!-- Icon & Code -->
      <div class="space-y-3">
        <div class="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border shadow-lg" :class="errorConfig.iconBoxClass">
          <component :is="errorConfig.icon" class="w-8 h-8" :class="errorConfig.iconClass" />
        </div>
        <div class="text-6xl font-black tracking-tighter bg-gradient-to-r from-cinema-crimson via-amber-400 to-cinema-gold bg-clip-text text-transparent font-mono">
          {{ code }}
        </div>
        <h1 class="text-2xl font-black text-white">{{ errorConfig.title }}</h1>
        <p class="text-xs sm:text-sm text-gray-400 leading-relaxed">
          {{ errorConfig.description }}
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          v-if="code === 500 || code === 503"
          @click="reloadPage"
          class="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg flex items-center gap-2"
        >
          <RotateCcw class="w-4 h-4" />
          <span>Thử Lại</span>
        </button>

        <button
          v-if="code === 403"
          @click="$router.back()"
          class="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-200 bg-cinema-950 hover:bg-gray-800 border border-gray-700 transition-all flex items-center gap-2"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Quay Lại</span>
        </button>

        <router-link
          to="/"
          class="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg flex items-center gap-2"
        >
          <Home class="w-4 h-4" />
          <span>Về Trang Chủ</span>
        </router-link>

        <router-link
          v-if="code === 404"
          to="/movies"
          class="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-cinema-gold bg-cinema-950 hover:bg-gray-800 border border-cinema-gold/30 transition-all flex items-center gap-2"
        >
          <Film class="w-4 h-4" />
          <span>Xem Phim Đang Chiếu</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ShieldAlert, FileQuestion, ServerCrash, Home, Film, ArrowLeft, RotateCcw } from 'lucide-vue-next'

const props = defineProps({
  code: {
    type: Number,
    default: 404
  }
})

const errorConfig = computed(() => {
  if (props.code === 403) {
    return {
      title: 'Truy Cập Bị Từ Chối',
      description: 'Tài khoản của bạn không có quyền truy cập vào khu vực này. Vui lòng kiểm tra lại phân quyền hoặc quay về trang chủ.',
      icon: ShieldAlert,
      iconClass: 'text-amber-400',
      iconBoxClass: 'bg-amber-500/10 border-amber-500/30'
    }
  }
  if (props.code === 500 || props.code === 503) {
    return {
      title: 'Lỗi Hệ Thống / Mất Kết Nối',
      description: 'Máy chủ đang gặp sự cố tạm thời hoặc mất kết nối mạng. Vui lòng tải lại trang hoặc thử lại sau ít phút.',
      icon: ServerCrash,
      iconClass: 'text-rose-400',
      iconBoxClass: 'bg-rose-500/10 border-rose-500/30'
    }
  }
  return {
    title: 'Không Tìm Thấy Trang',
    description: 'Trang, bộ phim hoặc suất chiếu bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ khỏi hệ thống.',
    icon: FileQuestion,
    iconClass: 'text-cinema-crimson',
    iconBoxClass: 'bg-cinema-crimson/10 border-cinema-crimson/30'
  }
})

const reloadPage = () => {
  window.location.reload()
}
</script>
