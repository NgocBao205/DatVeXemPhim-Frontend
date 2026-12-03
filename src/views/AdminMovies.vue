<template>
  <div class="space-y-8">
    <!-- Header (Đề mục cha để cuộn mượt về khi chuyển trang) -->
    <div ref="sectionHeaderRef" class="border-b border-gray-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 scroll-mt-6">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-cinema-gold">Khu Vực Quản Trị Phim</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2.5 mt-1">
          <Film class="w-6 h-6 text-cinema-crimson" />
          Quản Lý Phim & TMDB
        </h1>
      </div>
      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Filter Status Dropdown -->
        <select 
          v-model="statusFilter"
          @change="fetchMovies(1, false)"
          class="px-3 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="Đang chiếu">Đang chiếu</option>
          <option value="Sắp chiếu">Sắp chiếu</option>
          <option value="Lưu trữ">Lưu trữ</option>
        </select>

        <!-- Search input -->
        <div class="relative">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Tìm theo tựa phim..." 
            class="pl-8 pr-4 py-2 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold w-48 sm:w-56"
            @input="handleSearchDebounce"
          />
          <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
        </div>

        <!-- Add Manual Movie Button -->
        <button 
          @click="openManualModal"
          class="px-2 py-2 rounded-xl text-xs font-bold text-white bg-cinema-800 hover:bg-gray-700 border border-gray-700 transition-all flex items-center gap-1.5"
        >
          <Plus class="w-4 h-4 text-cinema-gold" />
          Thêm Phim Mới
        </button>

        <!-- Import TMDB Button -->
        <button 
          @click="showImportModal = true"
          class="px-3.5 py-2 rounded-xl text-xs font-bold text-cinema-950 bg-gradient-to-r from-cinema-gold to-amber-300 hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-gold/20 flex items-center gap-1.5 shrink-0"
        >
          <DownloadCloud class="w-4 h-4" />
          Nhập Phim TMDB
        </button>
      </div>
    </div>

    <!-- TMDB Import Modal with Autosuggest Search -->
    <div 
      v-if="showImportModal" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <DownloadCloud class="w-5 h-5 text-cinema-gold" />
            Tìm & Nhập Phim Tự Động Từ TMDB
          </h3>
          <button @click="showImportModal = false" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        <div class="space-y-2">
          <label class="block text-xs font-bold uppercase tracking-wider text-gray-300">
            Tìm kiếm phim theo tên (Gợi ý trực tiếp từ TMDB)
          </label>
          <div class="relative">
            <input
              v-model="tmdbSearchText"
              type="text"
              placeholder="Gõ tên phim: Avengers, Interstellar, Mai, Lật Mặt..."
              class="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cinema-gold"
              @input="handleTMDBSearch"
            />
            <Search class="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <Loader2 v-if="tmdbSearching" class="w-4 h-4 text-cinema-gold animate-spin absolute right-3 top-3" />
          </div>
        </div>

        <div v-if="tmdbSuggestions.length > 0" class="space-y-2 max-h-60 overflow-y-auto border border-gray-800 rounded-xl p-2 bg-cinema-950/60">
          <div 
            v-for="item in tmdbSuggestions" 
            :key="item.tmdb_id"
            class="p-2 rounded-lg bg-cinema-900/80 border border-gray-800/80 flex items-center justify-between gap-3 hover:border-cinema-gold/60 transition-all cursor-pointer"
            @click="selectTMDBMovie(item)"
          >
            <div class="flex items-center gap-2.5 truncate">
              <img :src="item.poster_url" class="w-8 h-12 object-cover rounded shrink-0 shadow" />
              <div class="truncate">
                <div class="text-xs font-bold text-white truncate">{{ item.title }}</div>
                <div class="text-[10px] text-gray-400">
                  Khởi chiếu: {{ item.release_date || 'N/A' }} • ★ {{ item.vote_average }} • TMDB ID: {{ item.tmdb_id }}
                </div>
              </div>
            </div>
            <button 
              type="button" 
              class="px-2.5 py-1 rounded bg-cinema-gold text-cinema-950 text-[10px] font-bold hover:brightness-110 shrink-0"
            >
              Chọn Phim Này
            </button>
          </div>
        </div>

        <form @submit.prevent="handleImportTMDB" class="space-y-4 pt-2 border-t border-gray-800">
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1">Hoặc Nhập Trực Tiếp TMDB ID</label>
            <input
              v-model="tmdbId"
              type="number"
              required
              placeholder="VD: 533535"
              class="w-full px-4 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cinema-gold"
            />
            <p class="text-[10px] text-gray-500 mt-1">
              Hệ thống tự động đồng bộ: Độ tuổi (P, K, T13, T16, T18), Trailer YouTube, Diễn viên và tự động thiết lập trạng thái theo ngày chiếu.
            </p>
          </div>

          <div 
            v-if="importMessage" 
            class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs"
          >
            {{ importMessage }}
          </div>

          <button
            type="submit"
            :disabled="importLoading || !tmdbId"
            class="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-cinema-950 bg-gradient-to-r from-cinema-gold to-amber-300 hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-gold/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Loader2 v-if="importLoading" class="w-4 h-4 animate-spin" />
            <span>{{ importLoading ? 'Đang kéo diễn viên & trailer...' : 'Xác Nhận Nhập Phim' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Manual Create & Edit Movie Modal -->
    <div 
      v-if="showEditOrCreateModal" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-2xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Film class="w-5 h-5 text-cinema-gold" />
            {{ isCreatingNew ? 'Thêm Phim Mới Thủ Công' : 'Chỉnh Sửa Phim: ' + editForm.title }}
          </h3>
          <button @click="showEditOrCreateModal = false" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        <form @submit.prevent="handleSubmitMovieForm" class="space-y-4 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2">
              <label class="block font-bold uppercase text-gray-300 mb-1">Tên Phim <span class="text-cinema-crimson">*</span></label>
              <input 
                v-model="editForm.title" 
                type="text" 
                required
                placeholder="VD: Mai, Đất Rừng Phương Nam..."
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>
            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Thời lượng (phút)</label>
              <input 
                v-model="editForm.duration" 
                type="number" 
                required
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Phân loại độ tuổi</label>
              <select 
                v-model="editForm.age_rating" 
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              >
                <option value="P">P (Phổ biến cho mọi đối tượng)</option>
                <option value="K">K (Dưới 13 tuổi có người giám hộ)</option>
                <option value="T13">T13 (Khán giả từ 13 tuổi trở lên)</option>
                <option value="T16">T16 (Khán giả từ 16 tuổi trở lên)</option>
                <option value="T18">T18 (Khán giả từ 18 tuổi trở lên)</option>
              </select>
            </div>

            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Ngày khởi chiếu</label>
              <input 
                v-model="editForm.release_date" 
                type="date" 
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>

            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Trạng thái phát hành</label>
              <select 
                v-model="editForm.status" 
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              >
                <option value="Sắp chiếu">Sắp chiếu</option>
                <option value="Đang chiếu">Đang chiếu</option>
                <option value="Lưu trữ">Lưu trữ</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Poster URL (Link ảnh)</label>
            <div class="flex gap-3 items-center">
              <input 
                v-model="editForm.poster_url" 
                type="url" 
                placeholder="https://image.tmdb.org/..."
                class="flex-grow px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
              <img 
                :src="editForm.poster_url || 'https://via.placeholder.com/80x120?text=Preview'" 
                class="w-10 h-14 object-cover rounded border border-gray-700 shrink-0 bg-cinema-950"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold uppercase text-gray-300 mb-1">Trailer URL (YouTube)</label>
              <input 
                v-model="editForm.trailer_url" 
                type="url" 
                placeholder="https://www.youtube.com/watch?v=..."
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>
            <div v-if="isCreatingNew">
              <label class="block font-bold uppercase text-gray-300 mb-1">Thể loại (cách nhau bởi dấu phẩy)</label>
              <input 
                v-model="editForm.genresText" 
                type="text" 
                placeholder="Hành động, Hài hước, Tâm lý"
                class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
              />
            </div>
          </div>

          <div>
            <label class="block font-bold uppercase text-gray-300 mb-1">Tóm tắt nội dung phim</label>
            <textarea 
              v-model="editForm.overview" 
              rows="3"
              placeholder="Mô tả tóm tắt cốt truyện phim..."
              class="w-full px-3 py-2 rounded-xl bg-cinema-950 border border-gray-700 text-white focus:outline-none focus:border-cinema-gold"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 pt-3 border-t border-gray-800">
            <button 
              type="button" 
              @click="showEditOrCreateModal = false"
              class="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:text-white font-bold"
            >
              Hủy
            </button>
            <button 
              type="submit"
              class="px-5 py-2 rounded-xl bg-cinema-gold text-cinema-950 font-bold hover:brightness-110 shadow-md"
            >
              {{ isCreatingNew ? 'Thêm Phim Mới' : 'Lưu Thay Đổi' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Movie Detail View Modal -->
    <div 
      v-if="selectedMovieDetail" 
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-2xl bg-cinema-900 border border-gray-800 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-gray-800 pb-3">
          <div class="flex items-center gap-2.5">
            <Film class="w-5 h-5 text-cinema-gold" />
            <h3 class="text-base font-bold text-white">
              Chi Tiết Phim: {{ selectedMovieDetail.title }}
            </h3>
          </div>
          <div class="flex items-center gap-2">
            <button 
              @click="openEditFromDetail"
              class="px-3 py-1 rounded-lg bg-cinema-crimson/20 border border-cinema-crimson/40 text-cinema-crimson hover:bg-cinema-crimson hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Pencil class="w-3.5 h-3.5" />
              Sửa Phim
            </button>
            <button @click="selectedMovieDetail = null" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row gap-5">
          <img 
            :src="selectedMovieDetail.poster_url" 
            class="w-40 aspect-[2/3] object-cover rounded-xl shadow-lg border border-gray-800 shrink-0 mx-auto sm:mx-0"
          />
          <div class="space-y-3 flex-grow text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-cinema-gold/20 text-cinema-gold border border-cinema-gold/30">
                {{ selectedMovieDetail.age_rating || 'P' }}
              </span>
              <span class="text-gray-400">• Khởi chiếu: {{ formatDate(selectedMovieDetail.release_date) }}</span>
              <span class="text-gray-500 font-mono">• TMDB ID: {{ selectedMovieDetail.tmdb_id || 'N/A' }}</span>
            </div>

            <div class="p-2.5 rounded-xl bg-cinema-950 border border-gray-800 flex items-center justify-around text-center">
              <div>
                <div class="text-[10px] text-gray-500 font-bold uppercase">Điểm TMDB</div>
                <div class="text-sm font-black text-amber-400">★ {{ selectedMovieDetail.vote_average || 0 }}/10</div>
              </div>
              <div class="h-6 w-px bg-gray-800"></div>
              <div>
                <div class="text-[10px] text-gray-500 font-bold uppercase">Đánh Giá Tại Rạp</div>
                <div class="text-sm font-black text-cinema-crimson">
                  ★ {{ selectedMovieDetail.user_rating || 0 }}/5
                  <span class="text-[10px] text-gray-400 font-normal">({{ selectedMovieDetail.review_count || 0 }} lượt)</span>
                </div>
              </div>
            </div>

            <div>
              <span class="text-gray-500 font-bold uppercase">Thời lượng:</span>
              <span class="text-white ml-2">{{ selectedMovieDetail.duration }} phút</span>
            </div>
            <div>
              <span class="text-gray-500 font-bold uppercase">Trạng thái:</span>
              <span class="text-cinema-gold ml-2 font-bold">{{ selectedMovieDetail.status }}</span>
            </div>
            <div>
              <span class="text-gray-500 font-bold uppercase">Thể loại:</span>
              <span class="text-gray-300 ml-2">{{ (selectedMovieDetail.genres || []).join(', ') || 'Chưa phân loại' }}</span>
            </div>
            <div v-if="selectedMovieDetail.trailer_url">
              <span class="text-gray-500 font-bold uppercase">Trailer:</span>
              <a :href="selectedMovieDetail.trailer_url" target="_blank" class="text-cinema-crimson ml-2 hover:underline font-semibold">
                Mở liên kết YouTube ↗
              </a>
            </div>
            <div>
              <span class="text-gray-500 font-bold uppercase">Tóm tắt cốt truyện:</span>
              <p class="text-gray-300 mt-1 leading-relaxed">{{ selectedMovieDetail.overview }}</p>
            </div>
          </div>
        </div>

        <div v-if="selectedMovieDetail.actors && selectedMovieDetail.actors.length > 0">
          <h4 class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Dàn Diễn Viên</h4>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div 
              v-for="a in selectedMovieDetail.actors" 
              :key="a.id"
              class="flex items-center gap-2 p-2 rounded-lg bg-cinema-950 border border-gray-800"
            >
              <img :src="a.avatar_url || 'https://via.placeholder.com/80x80'" class="w-7 h-7 rounded-full object-cover" />
              <div class="truncate">
                <div class="text-[11px] font-bold text-white truncate">{{ a.name }}</div>
                <div class="text-[10px] text-gray-400 truncate">{{ a.character_name }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Movies List Table -->
    <div class="bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-gray-400 uppercase tracking-wider border-b border-gray-800 bg-cinema-950/60">
            <tr>
              <th class="py-3.5 px-4">Tên Phim & Mã TMDB</th>
              <th class="py-3.5 px-4">Độ Tuổi</th>
              <th class="py-3.5 px-4">Thời Lượng</th>
              <th class="py-3.5 px-4">Khởi Chiếu</th>
              <th class="py-3.5 px-4">Điểm TMDB</th>
              <th class="py-3.5 px-4">Đánh Giá Tại Rạp</th>
              <th class="py-3.5 px-4">Trạng Thái</th>
              <th class="py-3.5 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <!-- Giữ nguyên các dòng hiện tại khi đang tải (opacity-50) để không bị sập chiều cao gây nhảy trang -->
          <tbody 
            class="divide-y divide-gray-800/60 transition-opacity" 
            :class="{ 'opacity-50 pointer-events-none': loadingMovies }"
          >
            <tr v-if="!loadingMovies && movies.length === 0">
              <td colspan="8" class="py-12 text-center text-gray-500">
                Không tìm thấy bộ phim nào phù hợp.
              </td>
            </tr>
            <tr v-for="m in movies" :key="m.id" class="hover:bg-gray-800/30 transition-colors">
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <img :src="m.poster_url" class="w-9 h-12 object-cover rounded shadow border border-gray-800 shrink-0" />
                  <div class="space-y-1 max-w-[210px]">
                    <div class="font-bold text-white truncate">{{ m.title }}</div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span v-if="m.tmdb_id" class="text-[10px] font-mono text-gray-500">ID: #{{ m.tmdb_id }}</span>
                      <span 
                        v-for="g in (m.genres || []).slice(0, 2)" 
                        :key="g"
                        class="text-[9px] px-1.5 py-0.2 rounded bg-gray-800 text-gray-400"
                      >
                        {{ g }}
                      </span>
                    </div>
                  </div>
                </div>
              </td>

              <td class="py-3 px-4">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  {{ m.age_rating || 'P' }}
                </span>
              </td>

              <td class="py-3 px-4 text-gray-300 font-mono">{{ m.duration }}'</td>

              <td class="py-3 px-4 text-gray-400">{{ formatDate(m.release_date) }}</td>

              <td class="py-3 px-4 font-bold text-amber-400">
                ★ {{ m.vote_average || 0 }}/10
              </td>

              <td class="py-3 px-4 text-gray-300">
                <span v-if="m.review_count > 0" class="text-cinema-crimson font-bold">
                  ★ {{ m.user_rating }}/5 ({{ m.review_count }})
                </span>
                <span v-else class="text-gray-500 text-[11px]">Chưa có</span>
              </td>

              <td class="py-3 px-4">
                <select 
                  :value="m.status" 
                  @change="handleStatusChange(m.id, $event.target.value)"
                  class="px-2 py-1 rounded-lg bg-cinema-950 border border-gray-700 text-gray-300 text-xs focus:outline-none focus:border-cinema-gold"
                >
                  <option value="Sắp chiếu">Sắp chiếu</option>
                  <option value="Đang chiếu">Đang chiếu</option>
                  <option value="Lưu trữ">Lưu trữ</option>
                </select>
              </td>

              <td class="py-3 px-4 text-right space-x-1.5">
                <button 
                  @click="openMovieDetail(m.id)"
                  class="px-2.5 py-1.5 rounded-lg bg-cinema-800 text-cinema-gold hover:bg-cinema-700 transition-all font-semibold"
                >
                  Chi Tiết
                </button>

                <button 
                  @click="openDirectEdit(m)"
                  class="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-cinema-950 transition-all"
                  title="Chỉnh sửa nhanh phim này"
                >
                  <Pencil class="w-3.5 h-3.5" />
                </button>

                <button 
                  v-if="!m.has_showtimes"
                  @click="handleDeleteMovie(m)"
                  class="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                  title="Xóa phim khỏi hệ thống"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
                <button 
                  v-else
                  disabled
                  class="p-1.5 rounded-lg bg-gray-800 text-gray-600 cursor-not-allowed"
                  title="Không thể xóa vì phim đã có suất chiếu. Vui lòng chuyển sang 'Lưu trữ'."
                >
                  <Trash2 class="w-3.5 h-3.5" />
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
          (Tổng cộng {{ pagination.total }} phim)
        </div>

        <div class="flex items-center gap-1.5">
          <button 
            @click="fetchMovies(pagination.page - 1, true)"
            :disabled="pagination.page <= 1 || loadingMovies"
            class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Trang trước
          </button>

          <button 
            v-for="p in visiblePages" 
            :key="p"
            @click="fetchMovies(p, true)"
            :disabled="loadingMovies"
            class="w-7 h-7 rounded-lg text-xs font-bold transition-all flex items-center justify-center"
            :class="p === pagination.page ? 'bg-cinema-crimson text-white shadow-sm' : 'bg-cinema-900 border border-gray-700 text-gray-300 hover:bg-gray-800'"
          >
            {{ p }}
          </button>

          <button 
            @click="fetchMovies(pagination.page + 1, true)"
            :disabled="pagination.page >= pagination.totalPages || loadingMovies"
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
  Film, 
  DownloadCloud, 
  Loader2, 
  Pencil, 
  Trash2, 
  Search, 
  Plus 
} from 'lucide-vue-next'

const movies = ref([])
const loadingMovies = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const sectionHeaderRef = ref(null)
let searchTimeout = null

// Pagination State
const pagination = reactive({
  page: 1,
  limit: 8,
  total: 0,
  totalPages: 1
})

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

// TMDB Import Modal State
const showImportModal = ref(false)
const tmdbSearchText = ref('')
const tmdbSuggestions = ref([])
const tmdbSearching = ref(false)
const tmdbId = ref('')
const importLoading = ref(false)
const importMessage = ref('')
let tmdbDebounceTimeout = null

// Detail & Edit State
const selectedMovieDetail = ref(null)
const showEditOrCreateModal = ref(false)
const isCreatingNew = ref(false)

const editForm = reactive({
  id: null,
  title: '',
  duration: 120,
  age_rating: 'P',
  poster_url: '',
  overview: '',
  trailer_url: '',
  release_date: '',
  status: 'Sắp chiếu',
  genresText: ''
})

const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : 'Chưa có'

// Fetch Movies with Pagination & Smooth Scroll to Parent Header
const fetchMovies = async (page = 1, shouldScroll = false) => {
  if (page < 1) return
  loadingMovies.value = true
  try {
    const params = {
      page,
      limit: pagination.limit
    }
    if (searchQuery.value) params.search = searchQuery.value
    if (statusFilter.value) params.status = statusFilter.value

    const res = await api.get('/movies', { params })
    if (res.data?.data) {
      movies.value = res.data.data
      pagination.page = res.data.pagination.page
      pagination.limit = res.data.pagination.limit || pagination.limit
      pagination.total = res.data.pagination.total
      pagination.totalPages = res.data.pagination.totalPages || 1
    } else {
      movies.value = res.data || []
      pagination.page = 1
      pagination.total = movies.value.length
      pagination.totalPages = 1
    }

    if (shouldScroll) {
      await nextTick()
      sectionHeaderRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  } catch (err) {
    console.error('Lỗi lấy danh sách phim:', err)
  } finally {
    loadingMovies.value = false
  }
}

const handleSearchDebounce = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    fetchMovies(1, false)
  }, 300)
}

// Live TMDB Search Autosuggest
const handleTMDBSearch = () => {
  clearTimeout(tmdbDebounceTimeout)
  if (!tmdbSearchText.value.trim()) {
    tmdbSuggestions.value = []
    return
  }

  tmdbDebounceTimeout = setTimeout(async () => {
    tmdbSearching.value = true
    try {
      const res = await api.get('/movies/tmdb/search', {
        params: { query: tmdbSearchText.value }
      })
      tmdbSuggestions.value = res.data
    } catch (e) {
      console.error(e)
    } finally {
      tmdbSearching.value = false
    }
  }, 400)
}

const selectTMDBMovie = (item) => {
  tmdbId.value = item.tmdb_id
  handleImportTMDB()
}

const handleImportTMDB = async () => {
  if (!tmdbId.value) return
  importLoading.value = true
  importMessage.value = ''
  try {
    const res = await api.post('/movies/import', { tmdb_id: tmdbId.value })
    importMessage.value = res.data?.message || 'Import thành công!'
    tmdbId.value = ''
    tmdbSearchText.value = ''
    tmdbSuggestions.value = []
    setTimeout(() => {
      showImportModal.value = false
      importMessage.value = ''
    }, 1500)
    fetchMovies(1, false)
  } catch (err) {
    importMessage.value = err.response?.data?.message || 'Lỗi kéo dữ liệu TMDB'
  } finally {
    importLoading.value = false
  }
}

// View Details
const openMovieDetail = async (id) => {
  try {
    const res = await api.get(`/movies/${id}`)
    selectedMovieDetail.value = res.data
  } catch (err) {
    alert('Không thể tải chi tiết bộ phim này')
  }
}

// Direct Edit from Table Button
const openDirectEdit = (movie) => {
  isCreatingNew.value = false
  editForm.id = movie.id
  editForm.title = movie.title
  editForm.duration = movie.duration
  editForm.age_rating = movie.age_rating || 'P'
  editForm.poster_url = movie.poster_url || ''
  editForm.overview = movie.overview || ''
  editForm.trailer_url = movie.trailer_url || ''
  editForm.release_date = movie.release_date ? dayjs(movie.release_date).format('YYYY-MM-DD') : ''
  editForm.status = movie.status || 'Sắp chiếu'
  showEditOrCreateModal.value = true
}

const openEditFromDetail = () => {
  const m = selectedMovieDetail.value
  selectedMovieDetail.value = null
  openDirectEdit(m)
}

// Open Manual Creation Modal
const openManualModal = () => {
  isCreatingNew.value = true
  editForm.id = null
  editForm.title = ''
  editForm.duration = 120
  editForm.age_rating = 'P'
  editForm.poster_url = ''
  editForm.overview = ''
  editForm.trailer_url = ''
  editForm.release_date = dayjs().format('YYYY-MM-DD')
  editForm.status = 'Đang chiếu'
  editForm.genresText = 'Hành động, Tâm lý'
  showEditOrCreateModal.value = true
}

const handleSubmitMovieForm = async () => {
  try {
    if (isCreatingNew.value) {
      const genres = editForm.genresText.split(',').map(g => g.trim()).filter(Boolean)
      await api.post('/movies', {
        title: editForm.title,
        duration: editForm.duration,
        age_rating: editForm.age_rating,
        poster_url: editForm.poster_url,
        overview: editForm.overview,
        trailer_url: editForm.trailer_url,
        release_date: editForm.release_date || null,
        status: editForm.status,
        genres: genres
      })
      alert('Thêm phim mới thủ công thành công!')
    } else {
      await api.put(`/movies/${editForm.id}`, {
        title: editForm.title,
        duration: editForm.duration,
        age_rating: editForm.age_rating,
        poster_url: editForm.poster_url,
        overview: editForm.overview,
        trailer_url: editForm.trailer_url,
        release_date: editForm.release_date || null,
        status: editForm.status
      })
      alert('Cập nhật thông tin phim thành công!')
    }

    showEditOrCreateModal.value = false
    fetchMovies(pagination.page, false)
  } catch (err) {
    alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu phim')
  }
}

const handleDeleteMovie = async (movie) => {
  if (!confirm(`Bạn có chắc muốn xóa vĩnh viễn phim "${movie.title}"?`)) return
  try {
    const res = await api.delete(`/movies/${movie.id}`)
    alert(res.data.message)
    fetchMovies(pagination.page, false)
  } catch (err) {
    alert(err.response?.data?.message || 'Không thể xóa phim này!')
  }
}

const handleStatusChange = async (id, newStatus) => {
  try {
    await api.patch(`/movies/${id}/status`, { status: newStatus })
    alert(`Đã đổi trạng thái sang: ${newStatus}`)
    fetchMovies(pagination.page, false)
  } catch (err) {
    alert('Lỗi cập nhật trạng thái')
  }
}

onMounted(() => {
  fetchMovies(1, false)
})
</script>