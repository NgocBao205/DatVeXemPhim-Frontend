<template>
  <div class="space-y-8">
    <!-- Header -->
    <div ref="sectionHeaderRef" class="border-b border-gray-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 scroll-mt-6">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-crimson">Xếp Lịch Chiếu Tự Động</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <CalendarClock class="w-6 h-6 text-cinema-gold" />
          Quản Lý & Xếp Suất Chiếu
        </h1>
      </div>
      <div class="flex flex-wrap items-center gap-2.5">
        <button 
          @click="openBulkModal"
          class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-crimson/25 flex items-center gap-2 shrink-0"
        >
          <PlusCircle class="w-4 h-4" />
          Xếp Lịch Hàng Loạt (Bulk)
        </button>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl p-4 shadow-xl space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <!-- Date quick buttons + Date picker -->
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 mr-1">
            <Calendar class="w-3.5 h-3.5 text-cinema-gold" />
            Ngày Chiếu:
          </span>
          <button 
            @click="setQuickDate('today')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            :class="isQuickDateActive('today') ? 'bg-cinema-crimson text-white shadow-sm shadow-cinema-crimson/30' : 'bg-cinema-950 text-gray-400 hover:text-white border border-gray-800'"
          >
            Hôm Nay
          </button>
          <button 
            @click="setQuickDate('tomorrow')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            :class="isQuickDateActive('tomorrow') ? 'bg-cinema-crimson text-white shadow-sm shadow-cinema-crimson/30' : 'bg-cinema-950 text-gray-400 hover:text-white border border-gray-800'"
          >
            Ngày Mai
          </button>
          <button 
            @click="setQuickDate('all')"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            :class="isQuickDateActive('all') ? 'bg-cinema-crimson text-white shadow-sm shadow-cinema-crimson/30' : 'bg-cinema-950 text-gray-400 hover:text-white border border-gray-800'"
          >
            Tất Cả
          </button>
          <input 
            v-model="filters.date"
            @change="fetchShowtimes(1)"
            type="date"
            class="px-3 py-1.5 rounded-lg bg-cinema-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
          />
        </div>

        <!-- Room, Status & Search inputs -->
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Room Filter -->
          <select 
            v-model="filters.room_id"
            @change="fetchShowtimes(1)"
            class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
          >
            <option value="">Tất cả phòng</option>
            <option v-for="r in activeRooms" :key="r.id" :value="r.id">
              {{ r.name }} ({{ r.capacity }} ghế)
            </option>
          </select>

          <!-- Status Filter -->
          <select 
            v-model="filters.status"
            @change="fetchShowtimes(1)"
            class="px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="Sắp chiếu">Sắp chiếu</option>
            <option value="Đang chiếu">Đang chiếu</option>
            <option value="Đã chiếu">Đã chiếu</option>
            <option value="Hủy">Hủy</option>
          </select>

          <!-- Search Movie Title -->
          <div class="relative">
            <input 
              v-model="filters.search" 
              type="text" 
              placeholder="Tìm phim..." 
              class="pl-8 pr-4 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold w-44 sm:w-52"
              @input="handleSearchDebounce"
            />
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          </div>

          <button 
            @click="resetFilters" 
            class="p-2 rounded-xl bg-gray-800 text-gray-400 hover:text-white transition-all text-xs"
            title="Đặt lại bộ lọc"
          >
            <RotateCcw class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Bulk Scheduling Modal (z-[100]) -->
    <div 
      v-if="showBulkModal" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <CalendarClock class="w-5 h-5 text-cinema-gold" />
            Tạo Suất Chiếu Hàng Loạt (Bulk Scheduling)
          </h3>
          <button @click="showBulkModal = false" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        <form @submit.prevent="handleBulkCreate" class="space-y-4">
          <!-- Select Movie (Đang chiếu + Sắp chiếu) -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Chọn Phim (Đang chiếu & Sắp chiếu)
            </label>
            <select 
              v-model="bulkForm.movie_id" 
              required
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            >
              <option value="" disabled>-- Chọn phim để xếp lịch --</option>
              <option v-for="m in schedulableMovies" :key="m.id" :value="m.id">
                [{{ m.status }}] {{ m.title }} ({{ m.duration }} phút) - Độ tuổi: {{ m.age_rating || 'P' }}
              </option>
            </select>
          </div>

          <!-- Select Room (Active rooms with capacity) -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Chọn Phòng Chiếu (Chỉ phòng đang hoạt động)
            </label>
            <select 
              v-model="bulkForm.room_id" 
              required
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            >
              <option value="" disabled>-- Chọn phòng chiếu --</option>
              <option v-for="r in activeRooms" :key="r.id" :value="r.id">
                {{ r.name }} ({{ r.capacity }} ghế) - {{ r.screen_type || '2D Standard' }}
              </option>
            </select>
          </div>

          <!-- Base Price with live formatted VND -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-300">
                Giá vé cơ bản (VNĐ)
              </label>
              <span class="text-xs font-bold text-cinema-crimson">
                {{ formatPrice(bulkForm.base_price) }}
              </span>
            </div>
            <input 
              v-model.number="bulkForm.base_price"
              type="number"
              min="10000"
              step="5000"
              required
              placeholder="VD: 75000"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
            />
          </div>

          <!-- Date Range Picker (from_date to to_date) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Từ Ngày</label>
              <input 
                v-model="bulkForm.from_date" 
                type="date"
                required
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
              />
            </div>
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1.5">Đến Ngày</label>
              <input 
                v-model="bulkForm.to_date" 
                type="date"
                required
                :min="bulkForm.from_date"
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs focus:outline-none focus:border-cinema-gold"
              />
            </div>
          </div>

          <!-- Dynamic Time Slots UI -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-bold uppercase tracking-wider text-gray-300">
                Khung Giờ Chiếu Mỗi Ngày ({{ bulkForm.time_slots.length }})
              </label>
              <div class="flex items-center gap-1.5">
                <button 
                  type="button" 
                  @click="addTimeSlot"
                  class="px-2 py-1 rounded bg-cinema-800 text-cinema-gold hover:bg-gray-700 text-[11px] font-bold flex items-center gap-1"
                >
                  <Plus class="w-3 h-3" /> Thêm Giờ
                </button>
              </div>
            </div>

            <!-- Quick Preset Slots Buttons -->
            <div class="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-cinema-950 border border-gray-800">
              <span class="text-[10px] text-gray-400 font-bold uppercase mr-1">Mẫu nhanh:</span>
              <button 
                v-for="preset in presetTimeSlots" 
                :key="preset"
                type="button"
                @click="addPresetSlot(preset)"
                class="px-2 py-0.5 rounded text-[10px] bg-gray-800 text-gray-300 hover:bg-cinema-crimson hover:text-white transition-colors"
              >
                + {{ preset }}
              </button>
            </div>

            <!-- Time Slots Inputs List -->
            <div class="space-y-2 max-h-40 overflow-y-auto pr-1">
              <div 
                v-for="(slot, idx) in bulkForm.time_slots" 
                :key="idx"
                class="flex items-center gap-2"
              >
                <div class="text-[11px] font-mono text-gray-500 w-6">#{{ idx + 1 }}</div>
                <input 
                  v-model="bulkForm.time_slots[idx]"
                  type="time" 
                  required
                  class="flex-grow px-3 py-1.5 rounded-xl bg-cinema-950 border border-gray-700 text-white text-xs font-mono focus:outline-none focus:border-cinema-gold"
                />
                <button 
                  type="button" 
                  @click="removeTimeSlot(idx)"
                  class="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  :disabled="bulkForm.time_slots.length <= 1"
                  :class="{'opacity-30 cursor-not-allowed': bulkForm.time_slots.length <= 1}"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- Total Showtimes Summary Badge -->
            <div class="p-2.5 rounded-xl bg-cinema-950 border border-gray-800 flex items-center justify-between text-xs">
              <span class="text-gray-400">Dự kiến tạo:</span>
              <span class="font-bold text-cinema-gold">
                {{ calculatedDays }} ngày × {{ bulkForm.time_slots.length }} khung giờ = 
                <span class="text-cinema-crimson text-sm">{{ totalCalculatedShowtimes }} suất chiếu</span>
              </span>
            </div>
          </div>

          <div v-if="bulkError" class="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {{ bulkError }}
          </div>

          <button
            type="submit"
            :disabled="bulkLoading || totalCalculatedShowtimes === 0"
            class="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-cinema-crimson hover:bg-cinema-crimsonHover active:scale-95 transition-all shadow-md shadow-cinema-crimson/25 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Loader2 v-if="bulkLoading" class="w-4 h-4 animate-spin" />
            <span>{{ bulkLoading ? 'Đang kiểm tra đụng lịch & tạo...' : `Xác Nhận Tạo ${totalCalculatedShowtimes} Suất Chiếu` }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Edit Showtime Modal (z-[100]) -->
    <div 
      v-if="showEditModal" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-md bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Pencil class="w-5 h-5 text-amber-400" />
            Chỉnh Sửa Suất Chiếu #{{ editForm.id }}
          </h3>
          <button @click="showEditModal = false" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        <!-- Warning if tickets already booked -->
        <div v-if="editForm.booked_tickets_count > 0" class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
          <AlertTriangle class="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div class="font-bold">Đã có {{ editForm.booked_tickets_count }} vé được mua!</div>
            <div class="text-[11px] text-amber-400/80 mt-0.5">
              Để bảo vệ quyền lợi khán giả, phòng và giờ chiếu không thể thay đổi. Bạn chỉ có thể sửa giá vé hoặc hủy suất chiếu.
            </div>
          </div>
        </div>

        <form @submit.prevent="handleUpdateShowtime" class="space-y-4 text-xs">
          <!-- Movie Title (Read-only) -->
          <div>
            <label class="block font-bold uppercase text-gray-400 mb-1">Phim</label>
            <div class="p-2.5 rounded-xl bg-cinema-950 border border-gray-800 text-white font-bold">
              {{ editForm.movie_title }} ({{ editForm.duration }} phút)
            </div>
          </div>

          <!-- Room -->
          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Phòng Chiếu</label>
            <select 
              v-model="editForm.room_id" 
              :disabled="editForm.booked_tickets_count > 0"
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option v-for="r in activeRooms" :key="r.id" :value="r.id">
                {{ r.name }} ({{ r.capacity }} ghế)
              </option>
            </select>
          </div>

          <!-- Start Time -->
          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Giờ Bắt Đầu</label>
            <input 
              v-model="editForm.start_time" 
              type="datetime-local" 
              :disabled="editForm.booked_tickets_count > 0"
              required
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold disabled:opacity-50 disabled:cursor-not-allowed font-mono"
            />
            <p class="text-[10px] text-gray-500 mt-1">Giờ kết thúc tự động cộng thêm {{ editForm.duration }}' chiếu + 30' dọn dẹp.</p>
          </div>

          <!-- Base Price -->
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="block font-bold uppercase text-gray-300">Giá Vé Cơ Bản (VNĐ)</label>
              <span class="font-bold text-cinema-crimson">{{ formatPrice(editForm.base_price) }}</span>
            </div>
            <input 
              v-model.number="editForm.base_price" 
              type="number" 
              min="10000"
              step="5000"
              required
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold font-mono"
            />
          </div>

          <!-- Status -->
          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Trạng Thái</label>
            <select 
              v-model="editForm.status" 
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            >
              <option value="Sắp chiếu">Sắp chiếu</option>
              <option value="Đang chiếu">Đang chiếu</option>
              <option value="Đã chiếu">Đã chiếu</option>
              <option value="Hủy">Hủy</option>
            </select>
          </div>

          <div v-if="editError" class="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {{ editError }}
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button 
              type="button" 
              @click="showEditModal = false"
              class="px-4 py-2 rounded-xl bg-cinema-800 text-gray-300 hover:text-white font-bold"
            >
              Hủy Bỏ
            </button>
            <button 
              type="submit" 
              :disabled="editLoading"
              class="px-5 py-2 rounded-xl bg-cinema-crimson hover:bg-cinema-crimsonHover text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Loader2 v-if="editLoading" class="w-3.5 h-3.5 animate-spin" />
              <span>Lưu Thay Đổi</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Showtimes List Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Phim</th>
              <th class="py-3.5 px-4">Phòng Chiếu</th>
              <th class="py-3.5 px-4">Giờ Bắt Đầu</th>
              <th class="py-3.5 px-4">Giờ Kết Thúc (+30' dọn)</th>
              <th class="py-3.5 px-4">Giá Vé Gốc</th>
              <th class="py-3.5 px-4">Vé Đã Bán</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
              <th class="py-3.5 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-800/60 transition-opacity" :class="{ 'opacity-50 pointer-events-none': loadingShowtimes }">
            <tr v-if="!loadingShowtimes && showtimes.length === 0">
              <td colspan="8" class="py-12 text-center text-gray-500">
                Không có suất chiếu nào phù hợp với bộ lọc hiện tại.
              </td>
            </tr>
            <tr 
              v-for="st in showtimes" 
              :key="st.id" 
              class="hover:bg-gray-800/30 transition-colors"
              :class="{'opacity-50 bg-red-950/10': st.status === 'Hủy'}"
            >
              <!-- Movie Info -->
              <td class="py-3 px-4">
                <div class="flex items-center gap-2.5">
                  <img 
                    :src="st.poster_url || 'https://via.placeholder.com/60x90'" 
                    class="w-8 h-11 object-cover rounded border border-gray-800 shrink-0" 
                  />
                  <div>
                    <div class="font-bold text-white max-w-[200px] truncate" :title="st.movie_title">{{ st.movie_title }}</div>
                    <div class="text-[10px] text-gray-400 font-mono">{{ st.duration }} phút</div>
                  </div>
                </div>
              </td>

              <!-- Room Info with Capacity -->
              <td class="py-3 px-4">
                <div class="font-semibold text-cinema-gold">{{ st.room_name }}</div>
                <div class="text-[10px] text-gray-400 font-mono">Sức chứa: {{ st.capacity }} ghế</div>
              </td>

              <!-- Start Time -->
              <td class="py-3 px-4 font-mono font-bold text-gray-200">
                {{ formatDateTime(st.start_time) }}
              </td>

              <!-- End Time (With 30m clean up note) -->
              <td class="py-3 px-4 font-mono text-gray-400">
                {{ formatDateTime(st.end_time) }}
              </td>

              <!-- Base Price -->
              <td class="py-3 px-4 font-bold text-cinema-crimson font-mono">
                {{ formatPrice(st.base_price) }}
              </td>

              <!-- Booked tickets count / Capacity -->
              <td class="py-3 px-4">
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-white font-mono">{{ st.booked_tickets_count || 0 }}</span>
                  <span class="text-gray-500 text-[10px]">/ {{ st.capacity }}</span>
                </div>
                <!-- Progress bar -->
                <div class="w-20 bg-gray-800 h-1 rounded-full mt-1 overflow-hidden">
                  <div 
                    class="bg-cinema-gold h-full rounded-full" 
                    :style="{ width: Math.min(100, Math.round(((st.booked_tickets_count || 0) / (st.capacity || 1)) * 100)) + '%' }"
                  ></div>
                </div>
              </td>

              <!-- Status badge -->
              <td class="py-3 px-4">
                <span 
                  class="px-2 py-0.5 rounded text-[10px] font-bold uppercase border"
                  :class="statusBadgeClass(st.status)"
                >
                  {{ st.status }}
                </span>
              </td>

              <!-- Actions Column -->
              <td class="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                <!-- Edit button -->
                <button 
                  @click="openEditModal(st)"
                  class="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-cinema-950 transition-all"
                  title="Chỉnh sửa suất chiếu"
                >
                  <Pencil class="w-3.5 h-3.5" />
                </button>

                <!-- Delete or Cancel button -->
                <button 
                  @click="handleDeleteOrCancel(st)"
                  class="p-1.5 rounded-lg transition-all"
                  :class="Number(st.booked_tickets_count || 0) > 0 ? 'bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white' : 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white'"
                  :title="Number(st.booked_tickets_count || 0) > 0 ? 'Hủy suất chiếu (Đã có vé bán)' : 'Xóa vĩnh viễn suất chiếu'"
                >
                  <Trash2 v-if="Number(st.booked_tickets_count || 0) === 0" class="w-3.5 h-3.5" />
                  <Ban v-else class="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="px-4 py-3 bg-cinema-950/80 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
        <div>
          Hiển thị trang <span class="font-bold text-white">{{ pagination.page }}</span> / {{ pagination.totalPages || 1 }} 
          (Tổng cộng {{ pagination.total }} suất chiếu)
        </div>

        <div class="flex items-center gap-1.5">
          <button
            @click="fetchShowtimes(pagination.page - 1, true)"
            :disabled="pagination.page <= 1 || loadingShowtimes"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang trước
          </button>
          <button
            v-for="p in visiblePages"
            :key="p"
            @click="fetchShowtimes(p, true)"
            :disabled="loadingShowtimes"
            class="w-7 h-7 rounded-lg text-xs font-bold transition-all flex items-center justify-center"
            :class="p === pagination.page ? 'bg-cinema-crimson text-white shadow-sm' : 'bg-cinema-900 border border-gray-700 text-gray-300 hover:bg-gray-800'"
          >
            {{ p }}
          </button>
          <button
            @click="fetchShowtimes(pagination.page + 1, true)"
            :disabled="pagination.page >= pagination.totalPages || loadingShowtimes"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang sau
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import api from '../services/api'
import dayjs from 'dayjs'
import { 
  CalendarClock, 
  PlusCircle, 
  Loader2, 
  Calendar, 
  Search, 
  RotateCcw, 
  Pencil, 
  Trash2, 
  Ban, 
  AlertTriangle,
  Plus 
} from 'lucide-vue-next'

const showtimes = ref([])
const movies = ref([])
const rooms = ref([])
const loadingShowtimes = ref(false)

// Pagination State
const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

// Search & Filter State
const filters = reactive({
  date: dayjs().format('YYYY-MM-DD'), // Mặc định hôm nay
  room_id: '',
  status: '',
  search: ''
})

let debounceTimer = null
const handleSearchDebounce = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    fetchShowtimes(1)
  }, 350)
}

// Preset slots for quick addition
const presetTimeSlots = ['09:00', '11:30', '14:00', '16:30', '19:00', '21:30', '23:45']

// Quick date helpers
const setQuickDate = (mode) => {
  if (mode === 'today') {
    filters.date = dayjs().format('YYYY-MM-DD')
  } else if (mode === 'tomorrow') {
    filters.date = dayjs().add(1, 'day').format('YYYY-MM-DD')
  } else if (mode === 'all') {
    filters.date = ''
  }
  fetchShowtimes(1)
}

const sectionHeaderRef = ref(null)

const fetchShowtimes = async (page = 1, shouldScroll = false) => {
  loadingShowtimes.value = true
  try {
    const params = { page, limit: pagination.limit }
    if (filters.date) params.date = filters.date
    if (filters.room_id) params.room_id = filters.room_id
    if (filters.status) params.status = filters.status
    if (filters.search) params.search = filters.search

    const res = await api.get('/showtimes', { params })
    if (res.data?.data) {
      showtimes.value = res.data.data
      pagination.page = res.data.pagination.page
      pagination.limit = res.data.pagination.limit
      pagination.total = res.data.pagination.total
      pagination.totalPages = res.data.pagination.totalPages
    } else {
      showtimes.value = res.data
    }

    if (shouldScroll) {
      await nextTick()
      sectionHeaderRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  } catch (err) {
    console.error('Lỗi tải danh sách suất chiếu:', err)
  } finally {
    loadingShowtimes.value = false
  }
}

const isQuickDateActive = (mode) => {
  if (mode === 'today') return filters.date === dayjs().format('YYYY-MM-DD')
  if (mode === 'tomorrow') return filters.date === dayjs().add(1, 'day').format('YYYY-MM-DD')
  if (mode === 'all') return !filters.date
  return false
}

const resetFilters = () => {
  filters.date = dayjs().format('YYYY-MM-DD')
  filters.room_id = ''
  filters.status = ''
  filters.search = ''
  fetchShowtimes(1)
}

// Filtered lists for dropdowns
const activeRooms = computed(() => {
  return rooms.value.filter(r => !r.status || r.status === 'Hoạt động')
})

const schedulableMovies = computed(() => {
  return movies.value.filter(m => m.status === 'Đang chiếu' || m.status === 'Sắp chiếu')
})

// Bulk Modal State
const showBulkModal = ref(false)
const bulkLoading = ref(false)
const bulkError = ref('')

const bulkForm = reactive({
  movie_id: '',
  room_id: '',
  base_price: 75000,
  from_date: dayjs().format('YYYY-MM-DD'),
  to_date: dayjs().add(2, 'day').format('YYYY-MM-DD'),
  time_slots: ['18:00', '20:45']
})

const addTimeSlot = () => {
  bulkForm.time_slots.push('14:00')
}

const addPresetSlot = (time) => {
  if (!bulkForm.time_slots.includes(time)) {
    bulkForm.time_slots.push(time)
    bulkForm.time_slots.sort()
  }
}

const removeTimeSlot = (idx) => {
  if (bulkForm.time_slots.length > 1) {
    bulkForm.time_slots.splice(idx, 1)
  }
}

const calculatedDays = computed(() => {
  if (!bulkForm.from_date || !bulkForm.to_date) return 0
  const start = dayjs(bulkForm.from_date)
  const end = dayjs(bulkForm.to_date)
  const diff = end.diff(start, 'day') + 1
  return diff > 0 ? diff : 0
})

const totalCalculatedShowtimes = computed(() => {
  return calculatedDays.value * (bulkForm.time_slots.length || 0)
})

const openBulkModal = () => {
  bulkError.value = ''
  if (!bulkForm.movie_id && schedulableMovies.value.length > 0) {
    bulkForm.movie_id = schedulableMovies.value[0].id
  }
  if (!bulkForm.room_id && activeRooms.value.length > 0) {
    bulkForm.room_id = activeRooms.value[0].id
  }
  showBulkModal.value = true
}

// Edit Showtime State
const showEditModal = ref(false)
const editLoading = ref(false)
const editError = ref('')

const editForm = reactive({
  id: null,
  movie_title: '',
  duration: 120,
  room_id: '',
  start_time: '',
  base_price: 75000,
  status: 'Sắp chiếu',
  booked_tickets_count: 0
})

const openEditModal = (st) => {
  editError.value = ''
  editForm.id = st.id
  editForm.movie_title = st.movie_title
  editForm.duration = st.duration || 120
  editForm.room_id = st.room_id
  editForm.start_time = dayjs(st.start_time).format('YYYY-MM-DDTHH:mm')
  editForm.base_price = Number(st.base_price)
  editForm.status = st.status
  editForm.booked_tickets_count = Number(st.booked_tickets_count || 0)
  showEditModal.value = true
}

// Formatters
const formatPrice = (v) => Number(v || 0).toLocaleString('vi-VN') + ' đ'
const formatDateTime = (d) => dayjs(d).format('HH:mm - DD/MM/YYYY')

const statusBadgeClass = (status) => {
  switch (status) {
    case 'Đang chiếu':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/30'
    case 'Sắp chiếu':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
    case 'Đã chiếu':
      return 'bg-gray-500/10 text-gray-400 border-gray-500/30'
    case 'Hủy':
      return 'bg-red-500/10 text-red-400 border-red-500/30'
    default:
      return 'bg-gray-500/10 text-gray-400 border-gray-500/30'
  }
}

// Visible Pages for Pagination
const visiblePages = computed(() => {
  const pages = []
  const total = pagination.totalPages || 1
  const cur = pagination.page
  const start = Math.max(1, cur - 2)
  const end = Math.min(total, cur + 2)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

const fetchAuxData = async () => {
  try {
    const [mRes, rRes] = await Promise.all([
      api.get('/movies?all=true'),
      api.get('/rooms')
    ])
    movies.value = mRes.data?.data || mRes.data || []
    rooms.value = rRes.data?.data || rRes.data || []
  } catch (err) {
    console.error('Lỗi tải danh mục phim/phòng:', err)
  }
}

// Bulk Create Handler
const handleBulkCreate = async () => {
  bulkError.value = ''
  bulkLoading.value = true

  if (!bulkForm.movie_id || !bulkForm.room_id) {
    bulkError.value = 'Vui lòng chọn phim và phòng chiếu'
    bulkLoading.value = false
    return
  }

  if (bulkForm.time_slots.length === 0) {
    bulkError.value = 'Vui lòng thêm ít nhất 1 khung giờ chiếu'
    bulkLoading.value = false
    return
  }

  // Cross multiply dates with time slots
  const startTimes = []
  const start = dayjs(bulkForm.from_date)
  const days = calculatedDays.value

  for (let i = 0; i < days; i++) {
    const dateStr = start.add(i, 'day').format('YYYY-MM-DD')
    for (const timeStr of bulkForm.time_slots) {
      if (timeStr) {
        startTimes.push(`${dateStr} ${timeStr}:00`)
      }
    }
  }

  try {
    const res = await api.post('/showtimes/bulk', {
      movie_id: bulkForm.movie_id,
      room_id: bulkForm.room_id,
      base_price: bulkForm.base_price,
      start_times: startTimes
    })

    alert(res.data?.message || `Đã tạo thành công ${res.data?.count || startTimes.length} suất chiếu!`)
    showBulkModal.value = false
    fetchShowtimes(1)
  } catch (err) {
    bulkError.value = err.response?.data?.message || 'Lỗi xếp lịch chiếu hàng loạt'
  } finally {
    bulkLoading.value = false
  }
}

// Update Showtime Handler
const handleUpdateShowtime = async () => {
  editError.value = ''
  editLoading.value = true

  try {
    const payload = {
      room_id: editForm.room_id,
      start_time: dayjs(editForm.start_time).format('YYYY-MM-DD HH:mm:ss'),
      base_price: editForm.base_price,
      status: editForm.status
    }

    const res = await api.put(`/showtimes/${editForm.id}`, payload)
    alert(res.data?.message || 'Cập nhật suất chiếu thành công!')
    showEditModal.value = false
    fetchShowtimes(pagination.page)
  } catch (err) {
    editError.value = err.response?.data?.message || 'Lỗi khi cập nhật suất chiếu'
  } finally {
    editLoading.value = false
  }
}

// Delete or Cancel Showtime Handler
const handleDeleteOrCancel = async (st) => {
  const bookedCount = Number(st.booked_tickets_count || 0)
  
  if (bookedCount > 0) {
    const confirmCancel = confirm(
      `Suất chiếu này đã có ${bookedCount} vé được bán!\n\n` +
      `Hệ thống sẽ chuyển trạng thái sang "Hủy" để bảo vệ lịch sử hóa đơn đặt vé.\n` +
      `Bạn có chắc chắn muốn hủy suất chiếu này không?`
    )
    if (!confirmCancel) return
  } else {
    const confirmDelete = confirm(
      `Xác nhận xóa vĩnh viễn suất chiếu:\n` +
      `- Phim: ${st.movie_title}\n` +
      `- Giờ: ${formatDateTime(st.start_time)}\n` +
      `- Phòng: ${st.room_name}\n\n` +
      `Hành động này không thể hoàn tác!`
    )
    if (!confirmDelete) return
  }

  try {
    const res = await api.delete(`/showtimes/${st.id}`)
    alert(res.data?.message || 'Đã xử lý suất chiếu thành công!')
    fetchShowtimes(pagination.page)
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi khi xóa/hủy suất chiếu')
  }
}

onMounted(async () => {
  await fetchAuxData()
  await fetchShowtimes(1)
})
</script>
