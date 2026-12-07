<template>
  <div class="min-h-screen flex bg-cinema-950 text-gray-100 selection:bg-cinema-crimson selection:text-white">
    <aside 
      class="relative bg-cinema-900 border-r border-gray-800 flex flex-col shrink-0 transition-all duration-300 ease-in-out"
      :class="sidebarOpen ? 'w-64' : 'w-20'"
    >
      <button
        @click="sidebarOpen = !sidebarOpen"
        :title="sidebarOpen ? 'Thu gọn thanh điều hướng' : 'Mở rộng thanh điều hướng'"
        class="absolute -right-3.5 top-5 z-30 w-7 h-7 rounded-full bg-cinema-900 hover:bg-gray-800 border border-gray-700 hover:border-cinema-gold/60 text-gray-400 hover:text-white flex items-center justify-center shadow-lg transition-all active:scale-90"
      >
        <ChevronLeft v-if="sidebarOpen" class="w-4 h-4" />
        <ChevronRight v-else class="w-4 h-4" />
      </button>

      <div 
        class="h-16 flex items-center border-b border-gray-800 transition-all duration-300"
        :class="sidebarOpen ? 'px-6 gap-3' : 'px-2 justify-center'"
      >
        <div 
          class="w-9 h-9 rounded-lg bg-gradient-to-tr from-amber-500 to-cinema-gold flex items-center justify-center text-cinema-950 font-black shadow-md shrink-0"
          title="CINEVIE ADMIN"
        >
          <ShieldAlert class="w-5 h-5 text-gray-950" />
        </div>
        <div v-if="sidebarOpen" class="overflow-hidden whitespace-nowrap">
          <h2 class="text-sm font-extrabold tracking-wider text-white">CINEVIE ADMIN</h2>
          <span class="text-[10px] text-amber-400 font-semibold tracking-wider uppercase">Portal Quản Trị</span>
        </div>
      </div>

      <nav class="flex-grow p-3 space-y-1.5 text-sm font-medium">
        <router-link
          to="/admin/dashboard"
          :title="!sidebarOpen ? 'Tổng Quan' : ''"
          class="flex items-center rounded-xl transition-all"
          :class="[
            sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5',
            $route.path === '/admin/dashboard' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
          ]"
        >
          <LayoutDashboard class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Tổng Quan</span>
        </router-link>

        <router-link
          to="/admin/movies"
          :title="!sidebarOpen ? 'Quản Lý Phim & TMDB' : ''"
          class="flex items-center rounded-xl transition-all"
          :class="[
            sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5',
            $route.path === '/admin/movies' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
          ]"
        >
          <Film class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Quản Lý Phim & TMDB</span>
        </router-link>

        <router-link
          to="/admin/showtimes"
          :title="!sidebarOpen ? 'Xếp Suất Chiếu' : ''"
          class="flex items-center rounded-xl transition-all"
          :class="[
            sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5',
            $route.path === '/admin/showtimes' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
          ]"
        >
          <CalendarClock class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Xếp Suất Chiếu</span>
        </router-link>

        <router-link
          to="/admin/rooms"
          :title="!sidebarOpen ? 'Phòng Chiếu & Ghế' : ''"
          class="flex items-center rounded-xl transition-all"
          :class="[
            sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5',
            $route.path === '/admin/rooms' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
          ]"
        >
          <DoorOpen class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Phòng Chiếu & Ghế</span>
        </router-link>

        <router-link
          to="/admin/tickets"
          :title="!sidebarOpen ? 'Đơn Đặt Vé' : ''"
          class="flex items-center rounded-xl transition-all"
          :class="[
            sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5',
            $route.path === '/admin/tickets' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
          ]"
        >
          <Ticket class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Đơn Đặt Vé</span>
        </router-link>

        <router-link
          to="/admin/users"
          :title="!sidebarOpen ? 'Quản Lý Người Dùng' : ''"
          class="flex items-center rounded-xl transition-all"
          :class="[
            sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5',
            $route.path === '/admin/users' ? 'bg-cinema-crimson text-white font-semibold shadow-md shadow-cinema-crimson/20' : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
          ]"
        >
          <Users class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Quản Lý Người Dùng</span>
        </router-link>

        <router-link
          to="/"
          :title="!sidebarOpen ? 'Về Giao Diện Khách' : ''"
          class="flex items-center rounded-xl text-gray-400 hover:bg-gray-800/80 hover:text-white transition-all mt-6"
          :class="sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-2.5'"
        >
          <Home class="w-[18px] h-[18px] shrink-0" />
          <span v-if="sidebarOpen" class="truncate">Về Giao Diện Khách</span>
        </router-link>
      </nav>

      <!-- User Profile & Logout Bottom Section -->
      <div class="p-3.5 border-t border-gray-800">
        <div 
          class="flex items-center"
          :class="sidebarOpen ? 'justify-between' : 'flex-col gap-2.5 justify-center'"
        >
          <div class="flex items-center gap-2.5">
            <div 
              class="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs uppercase border border-amber-500/30 shrink-0 overflow-hidden"
              :title="!sidebarOpen ? `${authStore.userName} (${authStore.userRole})` : ''"
            >
              <img 
                v-if="authStore.user?.avatar_url" 
                :src="authStore.user.avatar_url" 
                :alt="authStore.userName" 
                class="w-full h-full object-cover"
              />
              <span v-else>{{ authStore.userName.charAt(0) }}</span>
            </div>
            <div v-if="sidebarOpen" class="flex flex-col overflow-hidden">
              <span class="text-xs font-semibold text-gray-200 truncate max-w-[120px]">{{ authStore.userName }}</span>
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

    <div class="flex-grow flex flex-col overflow-y-auto min-w-0">
      <header class="h-16 bg-cinema-900/60 backdrop-blur-md border-b border-gray-800 px-6 flex items-center justify-between">
        <h1 class="text-base font-bold text-gray-200 truncate">Hệ Thống Quản Trị Rạp Phim Cinevie</h1>
        <div class="flex items-center gap-2 text-xs shrink-0">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span class="text-gray-300 font-medium">Bảng Điều Khiển</span>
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
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const sidebarOpen = ref(true)

const adminPortalPath = import.meta.env.VITE_ADMIN_PORTAL_PATH || '/portal-qtv-99x'

const handleLogout = () => {
  authStore.logout()
  router.push(adminPortalPath)
}
</script>