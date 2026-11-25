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
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import dayjs from 'dayjs'
import { UserCircle, Award, Ticket, ArrowRight } from 'lucide-vue-next'

const authStore = useAuthStore()
const user = computed(() => authStore.user || {})

const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''
</script>
