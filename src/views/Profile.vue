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
      <!-- Avatar with initials or photo + Upload Button -->
      <div class="relative group w-24 h-24 shrink-0">
        <div class="w-full h-full rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold p-1 shadow-xl">
          <div class="w-full h-full rounded-2xl bg-cinema-950 flex items-center justify-center overflow-hidden relative">
            <img v-if="user.avatar_url" :src="user.avatar_url" class="w-full h-full object-cover" />
            <span v-else class="text-3xl font-black text-cinema-gold uppercase">
              {{ (user.full_name || 'U').charAt(0) }}
            </span>

            <!-- Loading overlay khi đang upload -->
            <div v-if="uploadingAvatar" class="absolute inset-0 bg-black/70 flex items-center justify-center">
              <Loader2 class="w-6 h-6 text-cinema-gold animate-spin" />
            </div>
          </div>
        </div>

        <!-- Input file ẩn -->
        <input
          ref="avatarInput"
          type="file"
          accept="image/png, image/jpeg, image/webp"
          class="hidden"
          @change="handleAvatarChange"
        />

        <!-- Nút Camera nổi ở góc dưới phải -->
        <button
          @click="triggerAvatarUpload"
          :disabled="uploadingAvatar"
          title="Đổi ảnh đại diện"
          class="absolute -bottom-1.5 -right-1.5 p-2 rounded-xl bg-cinema-900 hover:bg-cinema-800 border border-gray-700 hover:border-cinema-gold text-gray-300 hover:text-cinema-gold shadow-lg transition-all active:scale-90"
        >
          <Camera class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Info Details -->
      <div class="flex-grow space-y-3 text-center sm:text-left">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 class="text-xl font-black text-white">{{ user.full_name }}</h2>
            <p class="text-xs text-gray-400 font-mono">{{ user.email }}</p>
          </div>
          <div class="flex items-center gap-2 self-center sm:self-auto">
            <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
              :class="{
                'bg-amber-500/10 text-amber-400 border border-amber-500/30': user.role === 'Admin',
                'bg-blue-500/10 text-blue-400 border border-blue-500/30': user.role === 'Staff',
                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30': user.role === 'Customer'
              }"
            >
              Hạng: {{ user.role || 'Customer' }}
            </span>
            <button
              @click="openEditModal"
              title="Chỉnh sửa thông tin & Đổi mật khẩu"
              class="p-2 rounded-xl bg-cinema-950 hover:bg-gray-800 border border-gray-700 hover:border-cinema-gold text-gray-300 hover:text-cinema-gold transition-all active:scale-95"
            >
              <Pencil class="w-4 h-4" />
            </button>
          </div>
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

    <!-- POPUP MODAL CHỈNH SỬA THÔNG TIN & ĐỔI MẬT KHẨU -->
    <div v-if="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cinema-950/85 backdrop-blur-md">
      <div class="bg-cinema-900 border border-gray-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
        <button @click="showEditModal = false" class="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-800">
          <X class="w-5 h-5" />
        </button>

        <div class="border-b border-gray-800 pb-3">
          <span class="text-[10px] font-bold uppercase tracking-widest text-cinema-gold">Cài Đặt Tài Khoản</span>
          <h3 class="text-lg font-black text-white mt-0.5">Quản Lý Hồ Sơ & Bảo Mật</h3>
        </div>

        <!-- Tabs -->
        <div class="grid grid-cols-2 gap-2 bg-cinema-950 p-1 rounded-xl border border-gray-800 text-xs">
          <button
            @click="editModalTab = 'profile'"
            :class="editModalTab === 'profile' ? 'bg-cinema-crimson text-white shadow-md' : 'text-gray-400 hover:text-white'"
            class="py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5"
          >
            <UserCog class="w-3.5 h-3.5" />
            <span>Thông Tin</span>
          </button>
          <button
            @click="editModalTab = 'password'"
            :class="editModalTab === 'password' ? 'bg-cinema-crimson text-white shadow-md' : 'text-gray-400 hover:text-white'"
            class="py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5"
          >
            <KeyRound class="w-3.5 h-3.5" />
            <span>Đổi Mật Khẩu</span>
          </button>
        </div>

        <!-- Tab 1: Chỉnh sửa thông tin -->
        <div v-if="editModalTab === 'profile'" class="space-y-4">
          <div v-if="profileMsg" :class="profileMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'" class="p-3 rounded-xl border text-xs">
            {{ profileMsg.text }}
          </div>

          <form @submit.prevent="handleUpdateProfile" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-gray-400 mb-1">Họ và tên</label>
              <input v-model="profileForm.full_name" type="text" required minlength="2" class="w-full px-3.5 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold" />
            </div>
            <div>
              <label class="block font-bold text-gray-400 mb-1">Số điện thoại</label>
              <input v-model="profileForm.phone" type="tel" placeholder="0912345678" class="w-full px-3.5 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white font-mono focus:outline-none focus:border-cinema-gold" />
            </div>
            <div>
              <label class="block font-bold text-gray-400 mb-1">Ngày sinh</label>
              <input v-model="profileForm.date_of_birth" type="date" class="w-full px-3.5 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white font-mono focus:outline-none focus:border-cinema-gold" />
            </div>
            <button type="submit" :disabled="savingProfile" class="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all disabled:opacity-50">
              {{ savingProfile ? 'Đang lưu...' : 'Lưu Thay Đổi' }}
            </button>
          </form>
        </div>

        <!-- Tab 2: Đổi mật khẩu -->
        <div v-else class="space-y-4">
          <div v-if="pwdMsg" :class="pwdMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'" class="p-3 rounded-xl border text-xs">
            {{ pwdMsg.text }}
          </div>

          <form @submit.prevent="handleChangePassword" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-gray-400 mb-1">Mật khẩu hiện tại</label>
              <input v-model="pwdForm.current_password" type="password" required placeholder="••••••••" class="w-full px-3.5 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold" />
            </div>
            <div>
              <label class="block font-bold text-gray-400 mb-1">Mật khẩu mới (≥8 ký tự & có ký tự đặc biệt)</label>
              <input v-model="pwdForm.new_password" type="password" required minlength="8" placeholder="••••••••" class="w-full px-3.5 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold" />
            </div>
            <div>
              <label class="block font-bold text-gray-400 mb-1">Xác nhận mật khẩu mới</label>
              <input v-model="pwdForm.confirm_password" type="password" required minlength="8" placeholder="••••••••" class="w-full px-3.5 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold" />
            </div>
            <button type="submit" :disabled="savingPwd" class="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50">
              {{ savingPwd ? 'Đang cập nhật...' : 'Xác Nhận Đổi Mật Khẩu' }}
            </button>
          </form>
        </div>
      </div>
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
              :disabled="isToggling[movie.movie_id]"
              title="Bỏ thích phim này"
              class="absolute top-2.5 right-2.5 p-2 rounded-full bg-cinema-950/80 backdrop-blur-md text-rose-500 hover:text-white hover:bg-rose-600 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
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
import { computed, ref, reactive, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import dayjs from 'dayjs'
import { UserCircle, Award, Ticket, ArrowRight, Heart, Trash2, UserCog, KeyRound, Pencil, X, Camera, Loader2 } from 'lucide-vue-next'
import api from '../services/api'

const authStore = useAuthStore()
const user = computed(() => authStore.user || {})
const isToggling = ref({})

const showEditModal = ref(false)
const editModalTab = ref('profile')

const openEditModal = () => {
  profileMsg.value = null
  pwdMsg.value = null
  editModalTab.value = 'profile'
  showEditModal.value = true
}

const favorites = ref([])
const loadingFavorites = ref(false)

// Profile Edit State
const savingProfile = ref(false)
const profileMsg = ref(null)
const profileForm = reactive({
  full_name: '',
  phone: '',
  date_of_birth: ''
})

// Change Password State
const savingPwd = ref(false)
const pwdMsg = ref(null)
const pwdForm = reactive({
  current_password: '',
  new_password: '',
  confirm_password: ''
})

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
  if (isToggling.value[movieId]) return

  isToggling.value[movieId] = true
  try {
    await api.post(`/favorites/toggle/${movieId}`)
    favorites.value = favorites.value.filter(m => m.movie_id !== movieId)
  } catch (err) {
    console.error('Lỗi hủy yêu thích phim:', err)
  } finally {
    isToggling.value[movieId] = false
  }
}

const handleUpdateProfile = async () => {
  savingProfile.value = true
  profileMsg.value = null
  try {
    const res = await api.put('/auth/profile', profileForm)
    if (res.data?.user) {
      authStore.user = res.data.user
      localStorage.setItem('user', JSON.stringify(res.data.user))
    }
    profileMsg.value = { type: 'success', text: res.data?.message || 'Cập nhật thành công!' }
  } catch (err) {
    profileMsg.value = { type: 'error', text: err.response?.data?.message || 'Lỗi cập nhật thông tin!' }
  } finally {
    savingProfile.value = false
  }
}

const handleChangePassword = async () => {
  pwdMsg.value = null
  if (pwdForm.new_password !== pwdForm.confirm_password) {
    pwdMsg.value = { type: 'error', text: 'Mật khẩu xác nhận không khớp!' }
    return
  }
  savingPwd.value = true
  try {
    const res = await api.put('/auth/change-password', {
      current_password: pwdForm.current_password,
      new_password: pwdForm.new_password
    })
    pwdMsg.value = { type: 'success', text: res.data?.message || 'Đổi mật khẩu thành công!' }
    pwdForm.current_password = ''
    pwdForm.new_password = ''
    pwdForm.confirm_password = ''
  } catch (err) {
    pwdMsg.value = { type: 'error', text: err.response?.data?.message || 'Lỗi đổi mật khẩu!' }
  } finally {
    savingPwd.value = false
  }
}

const avatarInput = ref(null)
const uploadingAvatar = ref(false)

const triggerAvatarUpload = () => {
  if (avatarInput.value) avatarInput.value.click()
}

const handleAvatarChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  if (file.size > 2 * 1024 * 1024) {
    alert('Ảnh đại diện không được vượt quá 2MB!')
    return
  }

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

  if (!cloudName || !uploadPreset) {
    alert('Chưa cấu hình VITE_CLOUDINARY_CLOUD_NAME hoặc VITE_CLOUDINARY_UPLOAD_PRESET trong file frontend-vue/.env!')
    return
  }

  uploadingAvatar.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)

    // 1. Upload trực tiếp lên Cloudinary
    const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData
    })
    const cloudData = await cloudRes.json()

    if (!cloudRes.ok || !cloudData.secure_url) {
      throw new Error(cloudData.error?.message || 'Upload lên Cloudinary thất bại')
    }

    // 2. Lưu URL công khai vào PostgreSQL qua Backend
    const res = await api.put('/auth/avatar', {
      avatar_url: cloudData.secure_url
    })

    if (res.data?.user) {
      authStore.user = res.data.user
      localStorage.setItem('user', JSON.stringify(res.data.user))
    }
    alert('✅ Cập nhật ảnh đại diện thành công!')
  } catch (err) {
    console.error('Lỗi upload avatar:', err)
    alert('Lỗi khi tải ảnh lên: ' + (err.message || 'Vui lòng thử lại'))
  } finally {
    uploadingAvatar.value = false
    event.target.value = ''
  }
}

onMounted(() => {
  if (authStore.user) {
    profileForm.full_name = authStore.user.full_name || ''
    profileForm.phone = authStore.user.phone || ''
    profileForm.date_of_birth = authStore.user.date_of_birth ? dayjs(authStore.user.date_of_birth).format('YYYY-MM-DD') : ''
  }
  loadFavorites()
})
</script>
