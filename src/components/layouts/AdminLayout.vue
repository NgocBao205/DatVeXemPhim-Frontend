<template>
  <div class="min-h-screen flex bg-cinema-950 text-gray-100 selection:bg-cinema-crimson selection:text-white">
    <!-- Admin Sidebar -->
    <aside 
      v-show="sidebarOpen"
      class="w-64 bg-cinema-900 border-r border-gray-800 flex flex-col shrink-0 transition-all duration-300"
    >
      <!-- Admin Header / Brand -->
      <div class="h-16 px-6 flex items-center gap-3 border-b border-gray-800">
        <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-amber-500 to-cinema-gold flex items-center justify-center text-cinema-950 font-black shadow-md">
          <ShieldAlert class="w-5 h-5 text-gray-950" />
        </div>
        <div>
          <h2 class="text-sm font-extrabold tracking-wider text-white">CINEVIE ADMIN</h2>
          <span class="text-[10px] text-amber-400 font-semibold tracking-wider uppercase">Portal Quản Trị</span>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-grow p-4 space-y-1.5 text-sm font-medium">
        <router-link
          to="/admin/dashboard"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all"
          :class="$route.path === '/admin/dashboard' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'"
        >
          <LayoutDashboard class="w-4 h-4" />
          Tổng Quan
        </router-link>

        <router-link
          to="/admin/movies"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all"
          :class="$route.path === '/admin/movies' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'"
        >
          <Film class="w-4 h-4" />
          Quản Lý Phim & TMDB
        </router-link>

        <router-link
          to="/admin/showtimes"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all"
          :class="$route.path === '/admin/showtimes' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'"
        >
          <CalendarClock class="w-4 h-4" />
          Xếp Suất Chiếu
        </router-link>

        <router-link
          to="/admin/rooms"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all"
          :class="$route.path === '/admin/rooms' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'"
        >
          <DoorOpen class="w-4 h-4" />
          Phòng Chiếu & Ghế
        </router-link>

        <router-link
          to="/admin/tickets"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all"
          :class="$route.path === '/admin/tickets' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'"
        >
          <Ticket class="w-4 h-4" />
          Đơn Đặt Vé
        </router-link>

        <router-link
          to="/admin/users"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all"
          :class="$route.path === '/admin/users' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'"
        >
          <Users class="w-4 h-4" />
          Quản Lý Người Dùng
        </router-link>

        <router-link
          to="/"
          class="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-gray-400 hover:bg-gray-800/80 hover:text-white transition-all mt-6"
        >
          <Home class="w-4 h-4" />
          Về Giao Diện Khách
        </router-link>
      </nav>

      <!-- User Profile & Logout Bottom Section -->
      <div class="p-4 border-t border-gray-800">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs uppercase border border-amber-500/30">
              {{ authStore.userName.charAt(0) }}
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-semibold text-gray-200 truncate max-w-[110px]">{{ authStore.userName }}</span>
              <span class="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{{ authStore.userRole }}</span>
            </div>
          </div>
          <button 
            @click="handleLogout"
            class="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
            title="Đăng xuất"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-grow flex flex-col overflow-y-auto">
      <header class="h-16 bg-cinema-900/60 backdrop-blur-md border-b border-gray-800 px-6 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            @click="sidebarOpen = !sidebarOpen"
            title="Đóng/Mở thanh điều hướng"
            class="p-2 rounded-xl bg-cinema-950 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-cinema-gold transition-all active:scale-95"
          >
            <Menu class="w-5 h-5" />
          </button>
          <h1 class="text-base font-bold text-gray-200">Hệ Thống Quản Trị Rạp Phim CINEVIE</h1>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span class="text-gray-300 font-medium">Bảng Điều Khiển Trực Tuyến</span>
        </div>
      </header>

      <main class="p-8">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { 
  ShieldAlert, 
  LayoutDashboard, 
  Film, 
  CalendarClock, 
  DoorOpen, 
  Ticket, 
  Users, 
  Home, 
  LogOut,
  Menu
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const sidebarOpen = ref(true)

const handleLogout = () => {
  authStore.logout()
  router.push('/portal-qtv-99x')
}
</script>
