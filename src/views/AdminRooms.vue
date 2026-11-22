<template>
  <div class="space-y-8">
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-gold">Hạ Tầng Rạp Phim</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <DoorOpen class="w-6 h-6 text-cinema-crimson" />
          Quản Lý Phòng Chiếu & Sơ Đồ Ghế
        </h1>
      </div>
      <button 
        @click="showCreateModal = true"
        class="px-4 py-2 rounded-xl text-xs font-bold text-cinema-950 bg-gradient-to-r from-cinema-gold to-amber-300 hover:brightness-110 active:scale-95 transition-all shadow-md flex items-center gap-2 shrink-0"
      >
        <PlusCircle class="w-4 h-4" />
        Thêm Phòng Chiếu Mới
      </button>
    </div>

    <!-- Rooms Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div 
        v-for="room in rooms" 
        :key="room.id"
        class="bg-cinema-900 border border-gray-800 rounded-2xl p-6 space-y-4 shadow-xl hover:border-cinema-gold/40 transition-all flex flex-col justify-between"
      >
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-mono font-bold text-cinema-gold uppercase tracking-wider">PHÒNG #{{ room.id }}</span>
            <span 
              :class="room.status === 'Hoạt động' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'"
              class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border"
            >
              {{ room.status }}
            </span>
          </div>
          <h3 class="text-lg font-black text-white">{{ room.name }}</h3>
          <p class="text-xs text-gray-400">
            Sức chứa tiêu chuẩn: <span class="text-white font-bold">{{ room.capacity }} ghế</span> (5 hàng × 8 cột)
          </p>
        </div>

        <!-- Mini preview grid -->
        <div class="p-4 rounded-xl bg-cinema-950 border border-gray-800 space-y-1.5">
          <div class="text-[10px] text-gray-500 uppercase tracking-widest text-center font-bold mb-1">MÀN HÌNH</div>
          <div class="w-full h-1 bg-cinema-gold/30 rounded mb-2"></div>
          <div v-for="r in 3" :key="r" class="flex justify-center gap-1">
            <div v-for="c in 8" :key="c" class="w-2.5 h-2.5 rounded-sm bg-gray-800"></div>
          </div>
        </div>

        <button 
          @click="viewRoomSeats(room)"
          class="w-full py-2 px-3 rounded-xl bg-cinema-800 text-xs font-bold text-cinema-gold hover:bg-cinema-700 transition-all"
        >
          Xem Cấu Hình Sơ Đồ Ghế
        </button>
      </div>
    </div>

    <!-- Create Room Modal -->
    <div 
      v-if="showCreateModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div class="w-full max-w-md bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white">Thêm Phòng Chiếu</h3>
          <button @click="showCreateModal = false" class="text-gray-400 hover:text-white">✕</button>
        </div>
        <form @submit.prevent="handleCreateRoom" class="space-y-4">
          <div>
            <label class="block text-xs font-bold uppercase text-gray-300 mb-1.5">Tên Phòng</label>
            <input 
              v-model="newRoomName"
              type="text"
              required
              placeholder="VD: Phòng IMAX Laser 03"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            />
          </div>
          <div>
            <label class="block text-xs font-bold uppercase text-gray-300 mb-1.5">Sức Chứa Ghế</label>
            <input 
              v-model="newRoomCapacity"
              type="number"
              required
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            />
          </div>
          <button 
            type="submit" 
            class="w-full py-2.5 rounded-xl text-xs font-bold text-cinema-950 bg-cinema-gold hover:brightness-110 active:scale-95 transition-all"
          >
            Lưu Phòng Chiếu Mới
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import { DoorOpen, PlusCircle } from 'lucide-vue-next'

const rooms = ref([])
const showCreateModal = ref(false)
const newRoomName = ref('')
const newRoomCapacity = ref(40)

const fetchRooms = async () => {
  try {
    const res = await api.get('/rooms')
    rooms.value = res.data
  } catch (err) {
    console.error('Lỗi lấy phòng:', err)
  }
}

const handleCreateRoom = async () => {
  try {
    await api.post('/rooms', {
      name: newRoomName.value,
      capacity: newRoomCapacity.value
    })
    alert('Thêm phòng chiếu thành công!')
    showCreateModal.value = false
    newRoomName.value = ''
    fetchRooms()
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi thêm phòng')
  }
}

const viewRoomSeats = (room) => {
  alert(`Cấu hình rạp ${room.name}:\n5 hàng ghế (A, B, C, D, E) x 8 cột = 40 ghế tiêu chuẩn.\nHàng C & D là ghế VIP, các hàng còn lại là ghế Standard.`)
}

onMounted(() => {
  fetchRooms()
})
</script>
