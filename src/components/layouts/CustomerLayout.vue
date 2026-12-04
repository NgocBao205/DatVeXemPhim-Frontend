<template>
  <div class="min-h-screen flex flex-col bg-cinema-950 text-gray-100 selection:bg-cinema-crimson selection:text-white">
    <!-- Header Navigation -->
    <header class="sticky top-0 z-40 bg-cinema-900/90 backdrop-blur-md border-b border-gray-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <!-- Logo & Brand -->
        <router-link to="/" class="flex items-center gap-2 group">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold flex items-center justify-center shadow-lg shadow-cinema-crimson/20 group-hover:scale-105 transition-transform duration-200">
            <Clapperboard class="w-5 h-5 text-white" />
          </div>
          <div class="flex flex-col">
            <span class="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-gray-200 to-cinema-gold bg-clip-text text-transparent">
              CINE<span class="text-cinema-crimson">VIE</span>
            </span>
            <span class="text-[10px] tracking-widest uppercase text-gray-400 font-semibold -mt-1">Cinema Experience</span>
          </div>
        </router-link>

        <!-- Navigation Links (Desktop) -->
        <nav class="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium">
          <router-link 
            to="/" 
            class="transition-colors hover:text-cinema-gold"
            :class="$route.path === '/' ? 'text-cinema-gold font-semibold' : 'text-gray-300'"
          >
            Trang Chủ
          </router-link>

          <!-- Dropdown: Khám Phá -->
          <div class="relative group py-2">
            <button 
              type="button"
              class="flex items-center gap-1 transition-colors hover:text-cinema-gold"
              :class="['/movies', '/showtimes'].includes($route.path) ? 'text-cinema-gold font-semibold' : 'text-gray-300'"
            >
              <span>Khám Phá</span>
              <ChevronDown class="w-4 h-4 transition-transform group-hover:rotate-180" />
            </button>
            <div class="absolute left-0 top-full pt-1 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
              <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-2 shadow-2xl space-y-1">
                <router-link 
                  to="/movies"
                  class="block px-3.5 py-2.5 rounded-xl hover:bg-gray-800/80 transition-colors"
                  :class="$route.path === '/movies' ? 'bg-gray-800/60' : ''"
                >
                  <div class="text-xs font-bold text-white flex items-center gap-2">
                    <Film class="w-3.5 h-3.5 text-cinema-gold" />
                    Phim
                  </div>
                  <div class="text-[11px] text-gray-400 mt-0.5">Danh sách phim đang chiếu & sắp chiếu</div>
                </router-link>
                <router-link 
                  to="/showtimes"
                  class="block px-3.5 py-2.5 rounded-xl hover:bg-gray-800/80 transition-colors"
                  :class="$route.path === '/showtimes' ? 'bg-gray-800/60' : ''"
                >
                  <div class="text-xs font-bold text-white flex items-center gap-2">
                    <CalendarClock class="w-3.5 h-3.5 text-cinema-crimson" />
                    Suất Chiếu
                  </div>
                  <div class="text-[11px] text-gray-400 mt-0.5">Tra cứu lịch chiếu theo ngày</div>
                </router-link>
              </div>
            </div>
          </div>

          <!-- Dropdown: Về Chúng Tôi -->
          <div class="relative group py-2">
            <button 
              type="button"
              class="flex items-center gap-1 transition-colors hover:text-cinema-gold"
              :class="['/about', '/contact'].includes($route.path) ? 'text-cinema-gold font-semibold' : 'text-gray-300'"
            >
              <span>Về Chúng Tôi</span>
              <ChevronDown class="w-4 h-4 transition-transform group-hover:rotate-180" />
            </button>
            <div class="absolute left-0 top-full pt-1 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
              <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-2 shadow-2xl space-y-1">
                <router-link 
                  to="/about"
                  class="block px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-gray-800/80 transition-colors"
                  :class="$route.path === '/about' ? 'text-cinema-gold bg-gray-800/60' : 'text-gray-300 hover:text-white'"
                >
                  Giới Thiệu
                </router-link>
                <router-link 
                  to="/contact"
                  class="block px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-gray-800/80 transition-colors"
                  :class="$route.path === '/contact' ? 'text-cinema-gold bg-gray-800/60' : 'text-gray-300 hover:text-white'"
                >
                  Liên Hệ
                </router-link>
              </div>
            </div>
          </div>

          <router-link 
            v-if="authStore.isAuthenticated"
            to="/my-tickets" 
            class="transition-colors hover:text-cinema-gold"
            :class="$route.path === '/my-tickets' ? 'text-cinema-gold font-semibold' : 'text-gray-300'"
          >
            Vé Của Tôi
          </router-link>
          <router-link 
            v-if="authStore.isStaff"
            to="/staff/pos" 
            class="transition-colors hover:text-amber-400 text-amber-400 font-semibold"
          >
            Quầy POS
          </router-link>
        </nav>

        <!-- Right Side: Auth / User Profile -->
        <div class="flex items-center gap-3">
          <template v-if="!authStore.isAuthenticated">
            <router-link 
              to="/register"
              class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg bg-cinema-800/80 border border-gray-700 text-gray-200 hover:border-cinema-gold/50 hover:text-cinema-gold transition-all duration-150"
            >
              Đăng Ký
            </router-link>
            <router-link 
              to="/login"
              class="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-cinema-crimson to-cinema-crimsonHover text-white shadow-md shadow-cinema-crimson/20 hover:brightness-110 active:scale-95 transition-all duration-150"
            >
              <User class="w-4 h-4" />
              Đăng Nhập
            </router-link>
          </template>

          <template v-else>
            <div class="relative flex items-center gap-2.5">
              <router-link
                to="/profile"
                class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cinema-800/80 border border-gray-700/60 hover:border-cinema-gold/40 transition-colors"
                title="Xem trang cá nhân"
              >
                <div class="w-7 h-7 rounded-full bg-cinema-gold/20 text-cinema-gold flex items-center justify-center text-xs font-bold uppercase overflow-hidden">
                  <img v-if="authStore.user?.avatar_url" :src="authStore.user.avatar_url" class="w-full h-full object-cover" />
                  <span v-else>{{ authStore.userName.charAt(0) }}</span>
                </div>
                <span class="text-xs font-medium text-gray-200 max-w-[120px] truncate">
                  {{ authStore.userName }}
                </span>
              </router-link>

              <!-- Admin Link if Admin -->
              <router-link
                v-if="authStore.isAdmin"
                to="/admin/dashboard"
                class="hidden sm:inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition-all font-semibold"
              >
                <Shield class="w-3.5 h-3.5" />
                Quản trị
              </router-link>

              <!-- Logout Button -->
              <button 
                @click="handleLogout"
                class="hidden md:inline-flex p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all"
                title="Đăng xuất"
              >
                <LogOut class="w-4 h-4" />
              </button>
            </div>
          </template>

          <!-- Mobile Hamburger Button -->
          <button
            @click="mobileMenuOpen = !mobileMenuOpen"
            class="md:hidden p-2 rounded-xl bg-cinema-950 border border-gray-800 text-gray-300 hover:text-cinema-gold transition-all"
            aria-label="Mở menu điều hướng"
          >
            <X v-if="mobileMenuOpen" class="w-5 h-5" />
            <Menu v-else class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Mobile Navigation Drawer -->
      <div 
        v-if="mobileMenuOpen"
        class="md:hidden bg-cinema-900 border-t border-gray-800 px-4 py-4 space-y-3 text-sm"
      >
        <router-link to="/" @click="mobileMenuOpen = false" class="block px-3 py-2 rounded-xl font-semibold" :class="$route.path === '/' ? 'bg-cinema-crimson/15 text-cinema-gold' : 'text-gray-300'">
          Trang Chủ
        </router-link>

        <div class="space-y-1">
          <div class="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-500">Khám Phá</div>
          <router-link to="/movies" @click="mobileMenuOpen = false" class="block px-5 py-2 rounded-xl text-gray-300 hover:bg-gray-800">
            Phim (Đang chiếu & Sắp chiếu)
          </router-link>
          <router-link to="/showtimes" @click="mobileMenuOpen = false" class="block px-5 py-2 rounded-xl text-gray-300 hover:bg-gray-800">
            Suất Chiếu (Tra cứu theo ngày)
          </router-link>
        </div>

        <div class="space-y-1">
          <div class="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-500">Về Chúng Tôi</div>
          <router-link to="/about" @click="mobileMenuOpen = false" class="block px-5 py-2 rounded-xl text-gray-300 hover:bg-gray-800">
            Giới Thiệu
          </router-link>
          <router-link to="/contact" @click="mobileMenuOpen = false" class="block px-5 py-2 rounded-xl text-gray-300 hover:bg-gray-800">
            Liên Hệ
          </router-link>
        </div>

        <router-link v-if="authStore.isAuthenticated" to="/my-tickets" @click="mobileMenuOpen = false" class="block px-3 py-2 rounded-xl text-gray-300 hover:bg-gray-800">
          Vé Của Tôi
        </router-link>
        <router-link v-if="authStore.isStaff" to="/staff/pos" @click="mobileMenuOpen = false" class="block px-3 py-2 rounded-xl text-amber-400 font-semibold hover:bg-gray-800">
          Quầy POS
        </router-link>

        <div v-if="authStore.isAuthenticated" class="pt-2 border-t border-gray-800 flex items-center justify-between gap-2">
          <router-link v-if="authStore.isAdmin" to="/admin/dashboard" @click="mobileMenuOpen = false" class="px-3 py-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold">
            Trang Quản Trị
          </router-link>
          <button @click="handleLogout" class="px-3 py-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-bold ml-auto">
            Đăng Xuất
          </button>
        </div>
      </div>
    </header>

    <!-- Page Content -->
    <main class="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <router-view />
    </main>

    <!-- Floating Chatbot Component (Chỉ hiển thị khi đã đăng nhập) -->
    <Chatbot v-if="authStore.isAuthenticated" />

    <!-- Modern Dark Footer -->
    <footer class="bg-cinema-900 border-t border-gray-800/80 mt-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div class="flex items-center gap-2 mb-3">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-cinema-crimson to-cinema-gold flex items-center justify-center">
                <Clapperboard class="w-4 h-4 text-white" />
              </div>
              <span class="text-lg font-bold tracking-wider text-white">
                CINE<span class="text-cinema-crimson">VIE</span>
              </span>
            </div>
            <p class="text-sm text-gray-400 leading-relaxed">
              Hệ thống đặt vé xem phim trực tuyến hiện đại với công nghệ xử lý ghế theo thời gian thực (Redis Lock + WebSockets) và trợ lý ảo thông minh AI.
            </p>
          </div>

          <div>
            <h4 class="text-xs uppercase tracking-widest text-cinema-gold font-bold mb-3">Tính Năng Cốt Lõi</h4>
            <ul class="text-sm text-gray-400 space-y-2">
              <li class="flex items-center gap-2">✓ Khóa ghế tức thì ngăn ngừa Race Condition</li>
              <li class="flex items-center gap-2">✓ AI Trợ lý CSKH & Lọc Spoiler thông minh</li>
              <li class="flex items-center gap-2">✓ Đồng bộ bán vé đa kênh Quầy (POS) & Online</li>
            </ul>
          </div>

          <div>
            <h4 class="text-xs uppercase tracking-widest text-cinema-gold font-bold mb-3">Thông Tin Niên Luận</h4>
            <p class="text-sm text-gray-400 leading-relaxed">
              Trường CNTT & TT — Đại học Cần Thơ (CTU).<br />
              Đề tài: Xây dựng hệ thống đặt vé xem phim trực tuyến.
            </p>
          </div>
        </div>

        <div class="border-t border-gray-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© 2026 CINEVIE. Toàn bộ bản quyền được bảo lưu.</p>
          <div class="flex gap-4 mt-2 sm:mt-0">
            <span class="hover:text-gray-400 cursor-pointer">Bảo mật</span>
            <span class="hover:text-gray-400 cursor-pointer">Điều khoản</span>
            <span class="hover:text-gray-400 cursor-pointer">Liên hệ</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import Chatbot from '../Chatbot.vue'
import { Clapperboard, User, Shield, LogOut, ChevronDown, Film, CalendarClock, Menu, X } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const mobileMenuOpen = ref(false)

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
