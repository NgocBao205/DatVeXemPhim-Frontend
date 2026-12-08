<template>
  <div class="max-w-7xl mx-auto py-8 px-4 space-y-8">
    <!-- Header & Mode Switcher -->
    <div class="border-b border-gray-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-amber-400">Hệ Thống Quầy Vé Rạp CINEVIE</span>
        <h1 class="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5 mt-1">
          <Store class="w-7 h-7 text-cinema-gold" />
          Màn Hình POS Nhân Viên
        </h1>
      </div>

      <!-- Tab Switcher & Home Button -->
      <div class="flex flex-wrap items-center gap-3">
        <router-link
          to="/"
          class="px-3.5 py-2 rounded-xl text-xs font-bold bg-cinema-900 hover:bg-gray-800 border border-gray-700 text-gray-300 hover:text-white transition-all flex items-center gap-1.5"
        >
          <Home class="w-4 h-4 text-cinema-gold" />
          <span>Về Trang Chủ</span>
        </router-link>

        <div class="flex items-center gap-2 bg-cinema-900 p-1.5 rounded-2xl border border-gray-800">
        <button
          @click="activePosTab = 'sell'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          :class="activePosTab === 'sell' ? 'bg-gradient-to-r from-cinema-crimson to-cinema-gold text-white shadow-md' : 'text-gray-400 hover:text-white'"
        >
          <Ticket class="w-4 h-4" />
          <span>Bán Vé Tại Quầy</span>
        </button>
        <button
          @click="activePosTab = 'checkin'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          :class="activePosTab === 'checkin' ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md' : 'text-gray-400 hover:text-white'"
        >
          <ScanLine class="w-4 h-4" />
          <span>Soát Vé / Check-in</span>
        </button>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 1: BÁN VÉ TẠI QUẦY ==================== -->
    <div v-if="activePosTab === 'sell'" class="space-y-8">
      <!-- Bộ Lọc & Tìm Kiếm Suất Chiếu -->
      <div class="bg-cinema-900 border border-gray-800 rounded-3xl p-6 space-y-5 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 class="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wider">
            <Clock class="w-4 h-4 text-cinema-gold" />
            Chọn Suất Chiếu Để Bán Vé
          </h3>

          <div class="flex flex-wrap items-center gap-3 text-xs">
            <!-- Tìm kiếm theo tên phim -->
            <div class="relative">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Tìm tên phim..."
                class="w-48 sm:w-60 pl-8 pr-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold"
              />
              <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            </div>

            <!-- Lọc nhanh theo ngày -->
            <div class="flex items-center gap-1 bg-cinema-950 p-1 rounded-xl border border-gray-800">
              <button
                @click="dateFilter = 'today'"
                class="px-3 py-1.5 rounded-lg font-bold transition-all"
                :class="dateFilter === 'today' ? 'bg-cinema-crimson text-white' : 'text-gray-400 hover:text-white'"
              >
                Hôm Nay
              </button>
              <button
                @click="dateFilter = 'tomorrow'"
                class="px-3 py-1.5 rounded-lg font-bold transition-all"
                :class="dateFilter === 'tomorrow' ? 'bg-cinema-crimson text-white' : 'text-gray-400 hover:text-white'"
              >
                Ngày Mai
              </button>
              <button
                @click="dateFilter = 'all'"
                class="px-3 py-1.5 rounded-lg font-bold transition-all"
                :class="dateFilter === 'all' ? 'bg-cinema-crimson text-white' : 'text-gray-400 hover:text-white'"
              >
                Tất Cả
              </button>
            </div>
          </div>
        </div>

        <!-- Danh sách Suất Chiếu -->
        <div v-if="filteredShowtimes.length === 0" class="text-center py-8 text-xs text-gray-500">
          Không tìm thấy suất chiếu nào phù hợp với bộ lọc hiện tại.
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 max-h-72 overflow-y-auto pr-1">
          <button
            v-for="st in filteredShowtimes"
            :key="st.id"
            @click="selectShowtime(st)"
            :class="selectedShowtime?.id === st.id ? 'border-cinema-gold bg-amber-500/10 ring-1 ring-cinema-gold/50' : 'border-gray-800 bg-cinema-950/70 hover:border-gray-700'"
            class="p-3 rounded-2xl border text-left transition-all flex items-center gap-3"
          >
            <img
              :src="st.poster_url || 'https://via.placeholder.com/60x90?text=Movie'"
              class="w-12 h-16 object-cover rounded-xl border border-gray-800 shrink-0"
            />
            <div class="min-w-0 flex-grow space-y-1">
              <div class="text-xs font-black text-white truncate" :title="st.movie_title">{{ st.movie_title }}</div>
              <div class="text-[11px] text-cinema-gold font-bold flex items-center gap-1.5">
                <span>{{ st.room_name }}</span>
                <span>•</span>
                <span class="font-mono">{{ formatTime(st.start_time) }}</span>
              </div>
              <div class="flex items-center justify-between text-[10px] text-gray-400">
                <span>{{ formatDate(st.start_time) }}</span>
                <span class="font-mono text-emerald-400 font-semibold">
                  {{ st.booked_tickets_count || 0 }}/{{ st.capacity || 100 }} ghế
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- Sơ Đồ Ghế Thực Tế & Giỏ Vé Tại Quầy -->
      <div v-if="selectedShowtime" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cột Trái: Sơ Đồ Ghế Động Từ DB -->
        <div class="lg:col-span-2 bg-cinema-900 border border-gray-800 rounded-3xl p-6 space-y-6 shadow-xl overflow-x-auto">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
            <div>
              <h3 class="text-base font-black text-white">Sơ Đồ Ghế: {{ selectedShowtime.room_name }}</h3>
              <p class="text-xs text-gray-400">{{ selectedShowtime.movie_title }} • {{ formatTime(selectedShowtime.start_time) }} ({{ formatDate(selectedShowtime.start_time) }})</p>
            </div>
            <div class="flex flex-wrap gap-3 text-[11px] font-semibold">
              <span class="flex items-center gap-1.5"><div class="w-3.5 h-3.5 rounded bg-gray-800 border border-gray-700"></div> Thường</span>
              <span class="flex items-center gap-1.5 text-amber-400"><div class="w-3.5 h-3.5 rounded bg-amber-500/20 border border-amber-500/50"></div> VIP (+ 15k)</span>
              <span class="flex items-center gap-1.5 text-pink-400"><div class="w-3.5 h-3.5 rounded bg-pink-500/20 border border-pink-500/50"></div> Couple (2 Thường + 30k)</span>
              <span class="flex items-center gap-1.5 text-emerald-400"><div class="w-3.5 h-3.5 rounded bg-emerald-600"></div> Chọn</span>
              <span class="flex items-center gap-1.5 text-cinema-crimson"><div class="w-3.5 h-3.5 rounded bg-cinema-crimson/30"></div> Đã bán</span>
            </div>
          </div>

          <!-- Màn Hình -->
          <div class="text-center space-y-2 max-w-lg mx-auto">
            <div class="h-2 rounded-full bg-gradient-to-r from-transparent via-cinema-gold to-transparent opacity-70"></div>
            <span class="text-[10px] uppercase tracking-widest text-gray-500 font-bold">MÀN HÌNH CHIẾU</span>
          </div>

          <!-- Loading Sơ đồ -->
          <div v-if="loadingSeats" class="py-12 text-center text-xs text-gray-400">
            <Loader2 class="w-6 h-6 animate-spin mx-auto text-cinema-gold mb-2" />
            Đang tải sơ đồ ghế thực tế...
          </div>

          <!-- Grid Ghế Động -->
          <div v-else class="min-w-[540px] space-y-2.5">
            <div v-for="rowKey in sortedRowKeys" :key="'pos-row-' + rowKey" class="flex items-center justify-center gap-2">
              <span class="w-5 text-xs font-black text-gray-500 text-center font-mono">{{ rowKey }}</span>
              <div class="flex gap-1.5">
                <button
                  v-for="seat in groupedSeats[rowKey]"
                  :key="seat.id"
                  @click="toggleSeat(seat)"
                  :disabled="isSeatBookedOrLocked(seat.id)"
                  :class="getSeatClasses(seat)"
                  :title="`${seat.row_letter}${seat.seat_number} (${seat.type}) - ${formatPrice(getSeatPrice(seat))}`"
                  class="rounded-lg text-[11px] font-bold transition-all flex items-center justify-center active:scale-90"
                  :style="{
                    width: seat.type === 'Couple' ? '3.8rem' : '1.95rem',
                    height: '1.95rem'
                  }"
                >
                  <span v-if="isSeatBookedOrLocked(seat.id)" class="text-cinema-crimson font-black">✕</span>
                  <span v-else>{{ seat.seat_number }}</span>
                </button>
              </div>
              <span class="w-5 text-xs font-black text-gray-500 text-center font-mono">{{ rowKey }}</span>
            </div>
          </div>
        </div>

        <!-- Cột Phải: Hóa Đơn Tạm Tính & Nút Thanh Toán -->
        <div class="bg-cinema-900 border border-gray-800 rounded-3xl p-6 flex flex-col justify-between space-y-6 shadow-xl">
          <div class="space-y-4">
            <h3 class="text-sm font-black text-white border-b border-gray-800 pb-3 uppercase tracking-wider">
              Thông Tin Hóa Đơn Quầy
            </h3>
            <div class="space-y-2.5 text-xs">
              <div class="flex justify-between">
                <span class="text-gray-400">Phim:</span>
                <span class="font-bold text-white text-right max-w-[180px] truncate">{{ selectedShowtime.movie_title }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">Phòng / Giờ:</span>
                <span class="font-bold text-cinema-gold">{{ selectedShowtime.room_name }} • {{ formatTime(selectedShowtime.start_time) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">Ghế đang chọn ({{ selectedSeats.length }}):</span>
                <span class="font-black text-emerald-400 font-mono text-right max-w-[180px]">
                  {{ selectedSeats.length > 0 ? selectedSeatNames.join(', ') : 'Chưa chọn' }}
                </span>
              </div>
              <div class="border-t border-gray-800 pt-3 flex justify-between items-center">
                <span class="text-sm font-bold text-gray-300">Tổng Tiền:</span>
                <span class="text-xl font-black text-cinema-crimson font-mono">{{ formatPrice(totalAmount) }}</span>
              </div>
            </div>
          </div>

          <button
            @click="openPosPaymentModal"
            :disabled="selectedSeats.length === 0"
            class="w-full py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Banknote class="w-4 h-4" />
            <span>Thanh Toán & Xuất Vé ({{ selectedSeats.length }} ghế)</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 2: SOÁT VÉ / CHECK-IN ==================== -->
    <div v-else class="max-w-2xl mx-auto space-y-6">
      <div class="bg-cinema-900 border border-gray-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
            <ScanLine class="w-6 h-6" />
          </div>
          <h2 class="text-xl font-black text-white">Soát Vé & Xác Nhận Vào Rạp</h2>
          <p class="text-xs text-gray-400">Nhập mã đặt vé (VD: <span class="font-mono text-cinema-gold">CNV...</span>) hoặc quét mã QR từ điện thoại khách hàng.</p>
        </div>

        <!-- Form Tra Cứu Mã Vé -->
        <form @submit.prevent="handleLookupTicket" class="flex gap-2">
          <input
            v-model="lookupCode"
            type="text"
            required
            placeholder="Nhập mã vé (VD: CNV123456ABC)..."
            class="flex-grow px-4 py-3 rounded-xl bg-cinema-950 border border-gray-700 text-sm text-white font-mono uppercase placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            :disabled="lookupLoading"
            class="px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all flex items-center gap-2 shrink-0 disabled:opacity-50"
          >
            <Loader2 v-if="lookupLoading" class="w-4 h-4 animate-spin" />
            <Search v-else class="w-4 h-4" />
            <span>Tra Cứu</span>
          </button>
        </form>

        <!-- Thông báo lỗi tra cứu -->
        <div v-if="lookupError" class="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2.5">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ lookupError }}</span>
        </div>

        <!-- Kết quả thông tin vé -->
        <div v-if="foundTicket" class="p-5 rounded-2xl bg-cinema-950 border border-gray-800 space-y-4">
          <div class="flex items-start gap-4">
            <img
              :src="foundTicket.poster_url || 'https://via.placeholder.com/80x120'"
              class="w-16 h-24 object-cover rounded-xl border border-gray-800 shrink-0"
            />
            <div class="space-y-1 flex-grow text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono font-bold text-cinema-gold">{{ foundTicket.booking_code || ('CINE-' + foundTicket.id) }}</span>
                <span
                  class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border"
                  :class="{
                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/30': foundTicket.status === 'Đã thanh toán',
                    'bg-blue-500/10 text-blue-400 border-blue-500/30': foundTicket.status === 'Đã xác nhận vào rạp',
                    'bg-rose-500/10 text-rose-400 border-rose-500/30': foundTicket.status === 'Hủy'
                  }"
                >
                  {{ foundTicket.status }}
                </span>
              </div>
              <h4 class="text-base font-black text-white">{{ foundTicket.movie_title }}</h4>
              <p class="text-gray-400">
                Phòng: <b class="text-cinema-gold">{{ foundTicket.room_name }}</b> • Ghế: <b class="text-white font-mono">{{ foundTicket.row_letter }}{{ foundTicket.seat_number }}</b>
              </p>
              <p class="text-gray-400">Suất chiếu: <b class="text-gray-200">{{ formatTime(foundTicket.start_time) }} - {{ formatDate(foundTicket.start_time) }}</b></p>
              <p v-if="foundTicket.customer_name" class="text-gray-500">Khách hàng: {{ foundTicket.customer_name }} ({{ foundTicket.customer_phone || foundTicket.customer_email }})</p>
            </div>
          </div>

          <!-- Nút Xác Nhận Vào Rạp -->
          <button
            v-if="foundTicket.status === 'Đã thanh toán'"
            @click="handleVerifyEntry"
            :disabled="verifyLoading"
            class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25"
          >
            <Loader2 v-if="verifyLoading" class="w-4 h-4 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4" />
            <span>Xác Nhận Cho Khách Vào Rạp</span>
          </button>

          <div v-else-if="foundTicket.status === 'Đã xác nhận vào rạp'" class="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs text-center font-bold">
            Vé này đã được soát và xác nhận vào rạp trước đó!
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== POPUP THANH TOÁN POS (TIỀN MẶT / VIETQR) ==================== -->
    <div v-if="showPosPaymentModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cinema-950/85 backdrop-blur-md">
      <div class="bg-cinema-900 border border-gray-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
        <button @click="showPosPaymentModal = false" class="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-800">
          <X class="w-5 h-5" />
        </button>

        <div class="border-b border-gray-800 pb-3">
          <span class="text-[10px] font-bold uppercase tracking-widest text-cinema-gold">Thanh Toán Tại Quầy POS</span>
          <h3 class="text-lg font-black text-white mt-0.5">Chọn Phương Thức Thanh Toán</h3>
        </div>

        <!-- Chọn Phương Thức: Tiền Mặt vs VietQR -->
        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <button
            @click="posPaymentMethod = 'Tiền mặt tại quầy'"
            :class="posPaymentMethod === 'Tiền mặt tại quầy' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400' : 'border-gray-800 bg-cinema-950 text-gray-400'"
            class="p-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all"
          >
            <Banknote class="w-4 h-4" />
            <span>Tiền Mặt</span>
          </button>
          <button
            @click="posPaymentMethod = 'VietQR'"
            :class="posPaymentMethod === 'VietQR' ? 'border-cinema-gold bg-amber-500/15 text-cinema-gold' : 'border-gray-800 bg-cinema-950 text-gray-400'"
            class="p-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all"
          >
            <QrCode class="w-4 h-4" />
            <span>VietQR</span>
          </button>
        </div>

        <!-- Tổng tiền cần thu -->
        <div class="p-3.5 rounded-xl bg-cinema-950 border border-gray-800 flex justify-between items-center text-xs">
          <span class="text-gray-400 font-semibold">Tổng tiền cần thu ({{ selectedSeats.length }} vé):</span>
          <span class="text-lg font-black text-cinema-crimson font-mono">{{ formatPrice(totalAmount) }}</span>
        </div>

        <!-- Luồng Tiền Mặt: Nhập tiền khách đưa & Tính tiền thừa -->
        <div v-if="posPaymentMethod === 'Tiền mặt tại quầy'" class="space-y-3 text-xs">
          <div>
            <label class="block font-bold text-gray-300 mb-1.5">Số tiền khách đưa (VNĐ)</label>
            <input
              v-model.number="cashGiven"
              type="number"
              min="0"
              step="1000"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <!-- Gợi ý mệnh giá nhanh -->
          <div class="flex flex-wrap gap-1.5">
            <button type="button" @click="cashGiven = totalAmount" class="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-mono">Đủ tiền</button>
            <button type="button" @click="cashGiven = 100000" class="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-mono">100k</button>
            <button type="button" @click="cashGiven = 200000" class="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-mono">200k</button>
            <button type="button" @click="cashGiven = 500000" class="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-mono">500k</button>
          </div>

          <div class="p-3.5 rounded-xl border flex justify-between items-center"
            :class="cashChange >= 0 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'"
          >
            <span class="font-bold">{{ cashChange >= 0 ? 'Tiền thừa thối lại khách:' : 'Khách đưa còn thiếu:' }}</span>
            <span class="text-base font-black font-mono">{{ formatPrice(Math.abs(cashChange)) }}</span>
          </div>
        </div>

        <!-- Luồng VietQR tại quầy -->
        <div v-else class="p-4 rounded-2xl bg-cinema-950 border border-gray-800 text-center space-y-2">
          <div class="w-40 h-40 bg-white p-1.5 rounded-xl mx-auto flex items-center justify-center">
            <img v-if="posQrData?.qr_url" :src="posQrData.qr_url" alt="VietQR POS" class="w-full h-full object-contain" />
            <Loader2 v-else class="w-6 h-6 animate-spin text-gray-800" />
          </div>
          <p v-if="posQrData?.bank_info" class="text-[11px] text-gray-400">
            {{ posQrData.bank_info.bank }} • <b class="text-white font-mono">{{ posQrData.bank_info.account_no }}</b> • {{ posQrData.bank_info.account_name }}
          </p>
        </div>

        <!-- Nút Xác Nhận Xuất Vé -->
        <button
          @click="handlePosCheckout"
          :disabled="posCheckoutLoading || (posPaymentMethod === 'Tiền mặt tại quầy' && cashChange < 0)"
          class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 active:scale-95 transition-all shadow-lg disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <Loader2 v-if="posCheckoutLoading" class="w-4 h-4 animate-spin" />
          <CheckCircle2 v-else class="w-4 h-4" />
          <span>{{ posCheckoutLoading ? 'Đang xuất vé...' : 'Xác Nhận Đã Thu Tiền & Xuất Vé' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { io } from 'socket.io-client'
import api from '../services/api'
import dayjs from 'dayjs'
import { 
  Store, Clock, Banknote, Search, Ticket, ScanLine, 
  Loader2, X, QrCode, CheckCircle2, AlertCircle, Home 
} from 'lucide-vue-next'

const activePosTab = ref('sell')

// Showtimes & Filter State
const showtimes = ref([])
const searchQuery = ref('')
const dateFilter = ref('all')
const selectedShowtime = ref(null)

// Seats & Realtime State
const roomSeats = ref([])
const bookedSeatIds = ref([])
const lockedSeatIds = ref([])
const selectedSeats = ref([])
const loadingSeats = ref(false)

// POS Payment Modal State
const showPosPaymentModal = ref(false)
const posPaymentMethod = ref('Tiền mặt tại quầy')
const cashGiven = ref(0)
const posCheckoutLoading = ref(false)

// Check-in / Lookup State
const lookupCode = ref('')
const lookupLoading = ref(false)
const lookupError = ref('')
const foundTicket = ref(null)
const verifyLoading = ref(false)

let socket

const formatTime = (d) => d ? dayjs(d).format('HH:mm') : ''
const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''
const formatPrice = (v) => Number(v || 0).toLocaleString('vi-VN') + ' đ'

// Lọc danh sách suất chiếu
const filteredShowtimes = computed(() => {
  const todayStr = dayjs().format('YYYY-MM-DD')
  const tomorrowStr = dayjs().add(1, 'day').format('YYYY-MM-DD')

  return showtimes.value.filter(st => {
    if (st.status === 'Hủy' || st.status === 'Đã chiếu') return false
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.trim().toLowerCase()
      if (!st.movie_title?.toLowerCase().includes(q)) return false
    }
    const stDate = dayjs(st.start_time).format('YYYY-MM-DD')
    if (dateFilter.value === 'today' && stDate !== todayStr) return false
    if (dateFilter.value === 'tomorrow' && stDate !== tomorrowStr) return false
    return true
  })
})

// Chọn suất chiếu -> Tải sơ đồ ghế thật từ DB
const selectShowtime = async (st) => {
  selectedShowtime.value = st
  selectedSeats.value = []
  loadingSeats.value = true
  try {
    const res = await api.get(`/showtimes/${st.id}`)
    roomSeats.value = res.data.seats || []
    bookedSeatIds.value = (res.data.booked_seats || []).map(Number)
    if (socket) {
      socket.emit('join_showtime', st.id)
    }
  } catch (err) {
    console.error('Lỗi tải sơ đồ ghế POS:', err)
  } finally {
    loadingSeats.value = false
  }
}

// Gom nhóm ghế theo hàng động
const groupedSeats = computed(() => {
  const groups = {}
  roomSeats.value.forEach(s => {
    if (!groups[s.row_letter]) groups[s.row_letter] = []
    groups[s.row_letter].push(s)
  })
  Object.keys(groups).forEach(r => groups[r].sort((a, b) => a.seat_number - b.seat_number))
  return groups
})

const sortedRowKeys = computed(() => Object.keys(groupedSeats.value).sort())

const isSeatBookedOrLocked = (seatId) => {
  return bookedSeatIds.value.includes(seatId) || lockedSeatIds.value.includes(seatId)
}

const toggleSeat = (seat) => {
  if (isSeatBookedOrLocked(seat.id)) return
  const idx = selectedSeats.value.findIndex(s => s.id === seat.id)
  if (idx > -1) selectedSeats.value.splice(idx, 1)
  else selectedSeats.value.push(seat)
}

const getSeatClasses = (seat) => {
  if (isSeatBookedOrLocked(seat.id)) {
    return 'bg-cinema-crimson/20 border border-cinema-crimson/40 text-cinema-crimson/40 cursor-not-allowed'
  }
  if (selectedSeats.value.some(s => s.id === seat.id)) {
    return 'bg-emerald-600 border border-emerald-400 text-white shadow-md scale-105'
  }
  if (seat.type === 'Couple') return 'bg-pink-500/10 border border-pink-500/40 text-pink-300 hover:bg-pink-500/25'
  if (seat.type === 'VIP') return 'bg-amber-500/10 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
  return 'bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white'
}

const getSeatPrice = (seat) => {
  let p = Number(selectedShowtime.value?.base_price || 75000)
  if (seat.type === 'VIP') p += 15000
  else if (seat.type === 'Couple') p += 30000
  return p
}

const selectedSeatNames = computed(() => selectedSeats.value.map(s => `${s.row_letter}${s.seat_number}`))
const totalAmount = computed(() => selectedSeats.value.reduce((sum, s) => sum + getSeatPrice(s), 0))
const cashChange = computed(() => (Number(cashGiven.value) || 0) - totalAmount.value)

const posQrData = ref(null)

const openPosPaymentModal = async () => {
  if (selectedSeats.value.length === 0) return
  cashGiven.value = totalAmount.value
  posQrData.value = null
  showPosPaymentModal.value = true

  try {
    const res = await api.post('/payment/create-url', {
      showtime_id: selectedShowtime.value.id,
      seat_ids: selectedSeats.value.map(s => s.id),
      payment_method: 'VietQR'
    })
    posQrData.value = res.data
  } catch (err) {
    console.error('Lỗi tạo mã VietQR POS:', err)
  }
}

const handlePosCheckout = async () => {
  posCheckoutLoading.value = true
  try {
    const seatIds = selectedSeats.value.map(s => s.id)
    const res = await api.post('/tickets/staff-sell', {
      showtime_id: selectedShowtime.value.id,
      seat_ids: seatIds,
      payment_method: posPaymentMethod.value
    })

    showPosPaymentModal.value = false
    alert(`XUẤT VÉ TẠI QUẦY THÀNH CÔNG!\n\nMã đơn vé: ${res.data.booking_code}\nGhế: ${selectedSeatNames.value.join(', ')}\nPhương thức: ${posPaymentMethod.value}`)
    
    // Cập nhật ghế đã bán trên màn hình
    seatIds.forEach(id => {
      if (!bookedSeatIds.value.includes(id)) bookedSeatIds.value.push(id)
    })
    selectedSeats.value = []
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi xuất vé tại quầy')
  } finally {
    posCheckoutLoading.value = false
  }
}

// Soát vé / Check-in
const handleLookupTicket = async () => {
  if (!lookupCode.value.trim()) return
  lookupLoading.value = true
  lookupError.value = ''
  foundTicket.value = null
  try {
    const res = await api.get(`/tickets/lookup/${encodeURIComponent(lookupCode.value.trim())}`)
    foundTicket.value = res.data.ticket
  } catch (err) {
    lookupError.value = err.response?.data?.message || 'Không tìm thấy vé này!'
  } finally {
    lookupLoading.value = false
  }
}

const handleVerifyEntry = async () => {
  if (!foundTicket.value) return
  verifyLoading.value = true
  try {
    const res = await api.patch(`/tickets/${foundTicket.value.id}/verify`)
    foundTicket.value.status = res.data.ticket.status
    alert('Xác nhận khách vào rạp thành công!')
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi xác nhận vé')
  } finally {
    verifyLoading.value = false
  }
}

onMounted(async () => {
  try {
    const res = await api.get('/showtimes?all=true')
    showtimes.value = res.data?.data || res.data || []
  } catch (err) {
    console.error('Lỗi tải suất chiếu POS:', err)
  }

  const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
  socket = io(socketUrl)
  socket.on('seat_locked', (data) => {
    if (selectedShowtime.value && data.showtime_id == selectedShowtime.value.id) {
      const sId = Number(data.seat_id)
      if (!lockedSeatIds.value.includes(sId)) lockedSeatIds.value.push(sId)
    }
  })
  socket.on('seat_unlocked', (data) => {
    if (selectedShowtime.value && data.showtime_id == selectedShowtime.value.id) {
      const sId = Number(data.seat_id)
      lockedSeatIds.value = lockedSeatIds.value.filter(id => id !== sId)
    }
  })
  socket.on('seat_sold', (data) => {
    if (selectedShowtime.value && data.showtime_id == selectedShowtime.value.id) {
      const sId = Number(data.seat_id)
      if (!bookedSeatIds.value.includes(sId)) bookedSeatIds.value.push(sId)
      lockedSeatIds.value = lockedSeatIds.value.filter(id => id !== sId)
    }
  })
})

onUnmounted(() => {
  if (socket) socket.disconnect()
})
</script>
