<template>
  <div class="space-y-8 pb-12">
    <!-- Header -->
    <div class="border-b border-gray-800 pb-5">
      <span class="text-xs font-bold uppercase tracking-widest text-cinema-crimson">Lịch Chiếu Theo Ngày</span>
      <h1 class="text-3xl font-black text-white flex items-center gap-2.5 mt-1">
        <CalendarClock class="w-7 h-7 text-cinema-gold" />
        Tra Cứu Suất Chiếu
      </h1>
    </div>

    <!-- Thanh chọn ngày ngang (7 ngày liên tiếp) -->
    <div class="flex items-center gap-2.5 overflow-x-auto pb-2 w-fit max-w-full mx-auto">
      <button
        v-for="day in next7Days"
        :key="day.dateStr"
        @click="selectDate(day.dateStr)"
        class="px-4 py-3 rounded-2xl border text-center transition-all shrink-0 min-w-[115px]"
        :class="selectedDate === day.dateStr ? 'bg-gradient-to-br from-cinema-crimson to-cinema-gold border-transparent text-white shadow-lg shadow-cinema-crimson/20' : 'bg-cinema-900 border-gray-800 text-gray-300 hover:border-gray-700'"
      >
        <div class="text-[11px] font-bold uppercase tracking-wider opacity-80">{{ day.label }}</div>
        <div class="text-sm font-black font-mono mt-0.5">{{ day.displayDate }}</div>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 3" :key="i" class="h-44 bg-cinema-900 rounded-3xl animate-pulse border border-gray-800"></div>
    </div>

    <!-- Grouped Movies Showtimes -->
    <div v-else-if="groupedMovies.length > 0" class="space-y-6">
      <div
        v-for="group in groupedMovies"
        :key="group.movie_id"
        class="bg-cinema-900 border border-gray-800 rounded-3xl p-6 flex flex-col md:flex-row gap-6 shadow-xl"
      >
        <!-- Cột trái: Thông tin phim -->
        <div class="flex gap-4 md:w-1/3 shrink-0 border-b md:border-b-0 md:border-r border-gray-800 pb-4 md:pb-0 md:pr-6">
          <router-link :to="`/movie/${group.movie_id}`" class="shrink-0">
            <img
              :src="group.poster_url || 'https://via.placeholder.com/120x180'"
              :alt="group.movie_title"
              class="w-24 h-36 object-cover rounded-2xl border border-gray-800 shadow-md hover:scale-105 transition-transform"
            />
          </router-link>
          <div class="space-y-2 text-xs">
            <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-cinema-crimson text-white inline-block">
              {{ group.age_rating || 'P' }}
            </span>
            <router-link :to="`/movie/${group.movie_id}`" class="block text-base font-black text-white hover:text-cinema-gold transition-colors">
              {{ group.movie_title }}
            </router-link>
            <div class="text-gray-400 flex items-center gap-1.5">
              <Clock class="w-3.5 h-3.5 text-cinema-gold" />
              <span>{{ group.duration || 120 }} phút</span>
            </div>
            <div v-if="group.genres?.length" class="text-[11px] text-gray-500">
              {{ group.genres.join(', ') }}
            </div>
          </div>
        </div>

        <!-- Cột phải: Các khung giờ chiếu -->
        <div class="flex-grow space-y-3">
          <div class="text-xs font-bold uppercase tracking-wider text-gray-400">
            Chọn suất chiếu ({{ group.showtimes.length }} suất):
          </div>
          <div class="flex flex-wrap gap-3">
            <router-link
              v-for="st in group.showtimes"
              :key="st.id"
              :to="`/booking/${st.id}`"
              class="px-4 py-3 rounded-2xl bg-cinema-950 hover:bg-gray-800 border border-gray-800 hover:border-cinema-gold transition-all group min-w-[145px]"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-base font-black text-white group-hover:text-cinema-gold font-mono">
                  {{ formatTime(st.start_time) }}
                </span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {{ st.room_name }}
                </span>
              </div>
              <div class="flex items-center justify-between text-[11px] text-gray-400 mt-1.5">
                <span class="font-mono text-cinema-crimson font-bold">{{ formatPrice(st.base_price) }}</span>
                <span class="text-emerald-400 font-mono">
                  {{ Math.max(0, (st.capacity || 100) - Number(st.booked_tickets_count || 0)) }} trống
                </span>
              </div>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="p-14 rounded-3xl bg-cinema-900/50 border border-gray-800 text-center space-y-2">
      <CalendarClock class="w-12 h-12 text-gray-600 mx-auto" />
      <h3 class="text-base font-bold text-gray-300">Chưa có suất chiếu nào trong ngày này</h3>
      <p class="text-xs text-gray-500">Vui lòng chọn ngày khác trên thanh lịch chiếu phía trên.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { CalendarClock, Clock } from 'lucide-vue-next'

const loading = ref(true)
const showtimes = ref([])
const moviesMap = ref({})

// Tạo 7 ngày liên tiếp
const next7Days = computed(() => {
  const days = []
  for (let i = 0; i < 7; i++) {
    const d = dayjs().add(i, 'day')
    let label = d.format('dddd')
    if (i === 0) label = 'Hôm nay'
    else if (i === 1) label = 'Ngày mai'
    else {
      const dayNames = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
      label = dayNames[d.day()]
    }
    days.push({
      dateStr: d.format('YYYY-MM-DD'),
      displayDate: d.format('DD/MM'),
      label
    })
  }
  return days
})

const selectedDate = ref(dayjs().format('YYYY-MM-DD'))

const formatTime = (d) => dayjs(d).format('HH:mm')
const formatPrice = (v) => Number(v || 0).toLocaleString('vi-VN') + 'đ'

const fetchShowtimesByDate = async (dateStr) => {
  loading.value = true
  try {
    const res = await api.get(`/showtimes?date=${dateStr}&all=true`)
    showtimes.value = res.data?.data || res.data || []
  } catch (err) {
    console.error('Lỗi tải suất chiếu theo ngày:', err)
  } finally {
    loading.value = false
  }
}

const selectDate = (dateStr) => {
  selectedDate.value = dateStr
  fetchShowtimesByDate(dateStr)
}

const groupedMovies = computed(() => {
  const now = dayjs()
  const isToday = selectedDate.value === now.format('YYYY-MM-DD')
  const groups = {}

  showtimes.value.forEach(st => {
    if (st.status === 'Hủy' || st.status === 'Đã chiếu') return
    if (isToday && dayjs(st.start_time).isBefore(now)) return

    if (!groups[st.movie_id]) {
      const mInfo = moviesMap.value[st.movie_id] || {}
      groups[st.movie_id] = {
        movie_id: st.movie_id,
        movie_title: st.movie_title,
        poster_url: st.poster_url,
        duration: st.duration,
        age_rating: mInfo.age_rating || 'P',
        genres: mInfo.genres || [],
        showtimes: []
      }
    }
    groups[st.movie_id].showtimes.push(st)
  })

  return Object.values(groups)
})

onMounted(async () => {
  try {
    const mRes = await api.get('/movies?all=true')
    const mList = mRes.data?.data || mRes.data || []
    mList.forEach(m => {
      moviesMap.value[m.id] = m
    })
  } catch (e) {
    console.log(e)
  }
  await fetchShowtimesByDate(selectedDate.value)
})
</script>
