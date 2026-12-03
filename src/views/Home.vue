<template>
  <div class="space-y-16 pb-16">
    <!-- 1. Hero Banner Slider Trượt Ngang Với Dãy Dấu Chấm Tròn & Nút Chuyển Tiếp -->
    <section v-if="hotMovies.length > 0" class="relative overflow-hidden rounded-3xl bg-cinema-900 border border-gray-800 shadow-2xl">
      <!-- Container trượt ngang -->
      <div 
        class="flex transition-transform duration-700 ease-in-out"
        :style="{ transform: `translateX(-${currentSlideIndex * 100}%)` }"
      >
        <div 
          v-for="(slideMovie, idx) in hotMovies" 
          :key="slideMovie.id"
          class="w-full shrink-0 relative min-h-[460px] sm:min-h-[500px] flex flex-col md:flex-row items-center justify-between p-6 sm:p-10 lg:p-12 gap-8"
        >
          <!-- Ambient Glow Backlit Background -->
          <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img 
              :src="slideMovie.poster_url" 
              class="w-full h-full object-cover object-center opacity-25 filter blur-xl scale-125" 
            />
            <div class="absolute inset-0 bg-gradient-to-r from-cinema-950 via-cinema-950/85 to-cinema-950/70"></div>
            <div class="absolute inset-0 bg-gradient-to-t from-cinema-950 via-transparent to-transparent"></div>
          </div>

          <!-- Hero Text Left -->
          <div class="relative z-10 max-w-xl space-y-4 text-left">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-cinema-crimson text-white shadow-md shadow-cinema-crimson/30 flex items-center gap-1.5">
                <Flame class="w-3.5 h-3.5 text-cinema-gold animate-bounce" />
                Phim Hot Trong Tuần ({{ idx + 1 }}/{{ hotMovies.length }})
              </span>
              <span class="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {{ slideMovie.age_rating || 'P' }}
              </span>
              <span class="text-xs text-gray-300 font-mono flex items-center gap-1">
                <Clock class="w-3.5 h-3.5 text-cinema-gold" />
                {{ slideMovie.duration || 120 }} phút
              </span>
            </div>

            <h1 class="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-md">
              {{ slideMovie.title }}
            </h1>

            <div class="flex items-center gap-3 text-xs font-semibold text-gray-300">
              <span class="text-amber-400 font-bold flex items-center gap-1">
                ★ {{ slideMovie.vote_average || '7.5' }}/10 TMDB
              </span>
              <span>•</span>
              <span class="text-gray-300">{{ (slideMovie.genres || ['Điện Ảnh']).join(', ') }}</span>
            </div>

            <p class="text-xs sm:text-sm text-gray-300 line-clamp-3 leading-relaxed drop-shadow min-h-[4rem]">
              {{ slideMovie.overview || 'Tác phẩm điện ảnh chiếu rạp hấp dẫn đang thu hút đông đảo khán giả đón xem với suất chiếu lấp đầy rạp.' }}
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              <router-link
                :to="`/movie/${slideMovie.id}#showtimes`"
                class="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-cinema-crimson/25 flex items-center gap-2"
              >
                <Ticket class="w-4 h-4" />
                Đặt Vé Ngay
              </router-link>
              <router-link
                :to="`/movie/${slideMovie.id}`"
                class="px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-200 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 hover:text-white transition-all flex items-center gap-2"
              >
                <Info class="w-4 h-4" />
                Xem Thông Tin Phim
              </router-link>

              <!-- Nút Thả Tim Phim Trực Tiếp Trên Hero -->
              <button
                @click="handleToggleFavorite(slideMovie.id)"
                :disabled="isToggling[slideMovie.id]"
                class="p-2.5 rounded-xl border transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                :class="isFavorited(slideMovie.id) ? 'bg-cinema-crimson/20 border-cinema-crimson text-cinema-crimson shadow-md' : 'bg-gray-800/80 border-gray-700 text-gray-400 hover:text-cinema-crimson hover:bg-gray-700'"
                title="Thêm vào danh sách yêu thích"
              >
                <Heart
                  class="w-4 h-4"
                  :class="{ 'fill-cinema-crimson': isFavorited(slideMovie.id), 'animate-pulse': isToggling[slideMovie.id] }"
                />
              </button>
            </div>
          </div>

          <!-- Hero Poster Right -->
          <div class="relative z-10 shrink-0 hidden md:block">
            <div class="relative group">
              <div class="absolute -inset-1 bg-gradient-to-tr from-cinema-crimson to-cinema-gold rounded-2xl blur-md opacity-40 group-hover:opacity-75 transition duration-500"></div>
              <img 
                :src="slideMovie.poster_url" 
                :alt="slideMovie.title"
                class="relative w-56 lg:w-64 aspect-[2/3] object-cover rounded-2xl shadow-2xl border border-white/10 transform -rotate-1 group-hover:rotate-0 transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Nút Điều Hướng Trái / Phải -->
      <button 
        @click="prevSlide"
        class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-cinema-950/70 border border-gray-700 hover:border-cinema-gold text-white flex items-center justify-center transition-all hover:scale-110"
      >
        <ChevronLeft class="w-5 h-5" />
      </button>
      <button 
        @click="nextSlide"
        class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-cinema-950/70 border border-gray-700 hover:border-cinema-gold text-white flex items-center justify-center transition-all hover:scale-110"
      >
        <ChevronRight class="w-5 h-5" />
      </button>

      <!-- DÃY DẤU CHẤM TRÒN NHỎ Ở CẠNH DƯỚI (SLIDER DOTS) -->
      <div class="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 p-1.5 rounded-full bg-cinema-950/80 border border-gray-800 backdrop-blur-md">
        <button
          v-for="(m, idx) in hotMovies"
          :key="'dot-' + m.id"
          @click="goToSlide(idx)"
          class="h-2 rounded-full transition-all duration-300"
          :class="idx === currentSlideIndex ? 'w-6 bg-gradient-to-r from-cinema-crimson to-cinema-gold shadow-sm' : 'w-2 bg-gray-600 hover:bg-gray-400'"
          :title="`Xem phim: ${m.title}`"
        ></button>
      </div>
    </section>

    <!-- 2. Danh Sách Lịch Chiếu Phim Tại Rạp (Kèm Ô Tìm Kiếm & Phân Trang 12 Phim) -->
    <section ref="moviesSectionRef" class="space-y-6 scroll-mt-24">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest text-cinema-crimson">Khám Phá Rạp CINEVIE</span>
          <h2 class="text-2xl font-black text-white flex items-center gap-2 mt-0.5">
            <Film class="w-6 h-6 text-cinema-gold" />
            Lịch Chiếu Phim Tại Rạp
          </h2>
        </div>

        <!-- Search Input & Filter Tabs -->
        <div class="flex flex-wrap items-center gap-3">
          <!-- Ô Tìm Kiếm Phim & Diễn Viên -->
          <div class="relative">
            <input 
              v-model="searchQuery"
              type="text"
              placeholder="Tìm theo tên phim, diễn viên..."
              class="w-56 sm:w-72 pl-8 pr-3 py-1.5 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          </div>

          <!-- Bộ lọc thể loại (Genre Filter) -->
          <select 
            v-model="selectedGenre"
            class="px-3 py-1.5 rounded-xl bg-cinema-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-cinema-gold"
          >
            <option value="">Tất cả thể loại</option>
            <option v-for="g in availableGenres" :key="g" :value="g">{{ g }}</option>
          </select>

          <!-- Tabs: Đang chiếu / Sắp chiếu -->
          <div class="flex items-center gap-1.5 bg-cinema-900 p-1 rounded-xl border border-gray-800">
            <button
              @click="switchTab('Đang chiếu')"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
              :class="activeTab === 'Đang chiếu' ? 'bg-cinema-crimson text-white shadow-md' : 'text-gray-400 hover:text-white'"
            >
              Đang Chiếu ({{ nowShowingMovies.length }})
            </button>
            <button
              @click="switchTab('Sắp chiếu')"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
              :class="activeTab === 'Sắp chiếu' ? 'bg-cinema-crimson text-white shadow-md' : 'text-gray-400 hover:text-white'"
            >
              Sắp Khởi Chiếu ({{ comingSoonMovies.length }})
            </button>
          </div>
        </div>
      </div>

      <!-- Movies Grid Display (Tối đa 12 phim mỗi trang) -->
      <div v-if="loading" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        <div v-for="i in 4" :key="i" class="animate-pulse space-y-3 bg-cinema-900 p-4 rounded-2xl border border-gray-800">
          <div class="w-full aspect-[2/3] bg-gray-800 rounded-xl"></div>
          <div class="h-4 bg-gray-800 rounded w-3/4"></div>
          <div class="h-3 bg-gray-800 rounded w-1/2"></div>
        </div>
      </div>

      <div v-else-if="paginatedMovies.length > 0" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        <div
          v-for="movie in paginatedMovies"
          :key="movie.id"
          class="group flex flex-col bg-cinema-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-cinema-gold/40 hover:shadow-2xl transition-all duration-300 relative"
        >
          <!-- Poster Thumbnail -->
          <div class="relative aspect-[2/3] overflow-hidden bg-cinema-950">
            <img
              :src="movie.poster_url || 'https://via.placeholder.com/500x750?text=No+Poster'"
              :alt="movie.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-cinema-950 via-transparent to-transparent opacity-80 group-hover:opacity-40 transition-opacity"></div>
            
            <!-- Age Rating Badge -->
            <div class="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-cinema-crimson text-white shadow-md">
              {{ movie.age_rating || 'P' }}
            </div>

            <!-- Duration Badge -->
            <div class="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] font-bold text-gray-200 border border-white/10 flex items-center gap-1 font-mono">
              <Clock class="w-3 h-3 text-cinema-gold" />
              {{ movie.duration || 120 }}'
            </div>

            <!-- Nút Tim Yêu Thích Nổi Trên Poster -->
            <button
              @click.stop="handleToggleFavorite(movie.id)"
              :disabled="isToggling[movie.id]"
              class="absolute bottom-3 right-3 p-2 rounded-full bg-cinema-950/80 backdrop-blur-md border border-white/10 transition-all hover:scale-110 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              :class="isFavorited(movie.id) ? 'text-cinema-crimson' : 'text-gray-400 hover:text-white'"
              title="Thích phim này"
            >
              <Heart
                class="w-4 h-4"
                :class="{ 'fill-cinema-crimson text-cinema-crimson': isFavorited(movie.id), 'animate-pulse': isToggling[movie.id] }"
              />
            </button>
          </div>

          <!-- Card Content -->
          <div class="p-4 flex flex-col flex-grow justify-between gap-3 text-xs">
            <div>
              <div class="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                <span class="text-amber-400 font-bold">★ {{ movie.vote_average || '0.0' }}</span>
                <span v-if="movie.user_rating > 0" class="text-emerald-400 font-semibold">Khán giả: {{ movie.user_rating }}★</span>
                <span v-else>{{ movie.release_date ? formatDate(movie.release_date) : 'Đang chiếu' }}</span>
              </div>
              <h3 class="font-bold text-sm text-white group-hover:text-cinema-gold transition-colors line-clamp-1" :title="movie.title">
                {{ movie.title }}
              </h3>
              <p class="text-[11px] text-gray-400 mt-1 line-clamp-1">
                {{ (movie.genres || ['Điện Ảnh']).join(', ') }}
              </p>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-1">
              <router-link
                :to="`/movie/${movie.id}`"
                class="py-2 px-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-gray-300 bg-cinema-950 hover:bg-gray-800 hover:text-white transition-all border border-gray-700"
              >
                Chi Tiết
              </router-link>
              <router-link
                v-if="movie.has_showtimes"
                :to="`/movie/${movie.id}#showtimes`"
                class="py-2 px-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md flex items-center justify-center gap-1"
              >
                <Ticket class="w-3 h-3" />
                Đặt Vé
              </router-link>
              <button
                v-else
                disabled
                class="py-2 px-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider text-center text-gray-500 bg-gray-800/60 border border-gray-800 cursor-not-allowed"
              >
                Chưa có suất
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-16 bg-cinema-900 rounded-2xl border border-gray-800">
        <Film class="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <h3 class="text-base font-bold text-gray-300">Không tìm thấy bộ phim nào phù hợp</h3>
        <p class="text-xs text-gray-500 mt-1">Vui lòng thử tìm kiếm với từ khóa khác</p>
      </div>

      <!-- THANH PHÂN TRANG (PAGINATION) TỐI ĐA 12 PHIM/TRANG -->
      <div v-if="totalPages > 1" class="flex items-center justify-center gap-2 pt-4">
        <button
          @click="changePage(currentPage - 1)"
          :disabled="currentPage <= 1"
          class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-800 text-xs text-gray-400 hover:text-white disabled:opacity-40 transition-all"
        >
          Trang trước
        </button>

        <button
          v-for="p in totalPages"
          :key="'p-' + p"
          @click="changePage(p)"
          class="w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center border"
          :class="p === currentPage ? 'bg-cinema-crimson text-white border-cinema-crimson shadow-md' : 'bg-cinema-900 border-gray-800 text-gray-400 hover:text-white'"
        >
          {{ p }}
        </button>

        <button
          @click="changePage(currentPage + 1)"
          :disabled="currentPage >= totalPages"
          class="px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-800 text-xs text-gray-400 hover:text-white disabled:opacity-40 transition-all"
        >
          Trang sau
        </button>
      </div>
    </section>

    <!-- 3. Khu Vực Công Nghệ Phòng Chiếu Đẳng Cấp -->
    <section class="space-y-6 pt-4">
      <div class="border-b border-gray-800 pb-4">
        <span class="text-xs font-bold uppercase tracking-widest text-cinema-gold">Hạ Tầng Điện Ảnh</span>
        <h2 class="text-2xl font-black text-white mt-0.5">Tiêu Chuẩn Phòng Chiếu Hiện Đại</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 space-y-3 hover:border-cinema-gold/40 transition-all">
          <div class="w-12 h-12 rounded-xl bg-cinema-gold/10 text-cinema-gold flex items-center justify-center font-bold">
            <Tv class="w-6 h-6" />
          </div>
          <h3 class="font-bold text-white text-base">IMAX Laser Siêu Sắc Nét</h3>
          <p class="text-xs text-gray-400 leading-relaxed">
            Màn hình cong khổng lồ tràn viền với máy chiếu Laser kép 4K thế hệ mới nhất, mang đến hình ảnh rực rỡ và độ tương phản tuyệt mỹ.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 space-y-3 hover:border-cinema-crimson/40 transition-all">
          <div class="w-12 h-12 rounded-xl bg-red-500/10 text-cinema-crimson flex items-center justify-center font-bold">
            <Volume2 class="w-6 h-6" />
          </div>
          <h3 class="font-bold text-white text-base">Dolby Atmos Vòm 360°</h3>
          <p class="text-xs text-gray-400 leading-relaxed">
            Hệ thống âm thanh đa chiều 64 kênh độc lập chuyển động xung quanh bạn, giúp bạn hòa mình trọn vẹn vào từng khoảnh khắc điện ảnh.
          </p>
        </div>

        <div class="p-6 rounded-2xl bg-cinema-900 border border-gray-800 space-y-3 hover:border-emerald-500/40 transition-all">
          <div class="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
            <Armchair class="w-6 h-6" />
          </div>
          <h3 class="font-bold text-white text-base">Ghế Da VIP & Couple Tinh Tế</h3>
          <p class="text-xs text-gray-400 leading-relaxed">
            Khoang ghế bọc da cao cấp êm ái, khoảng cách để chân rộng rãi và ghế đôi riêng tư mang lại sự thư giãn tối đa cho các cặp đôi.
          </p>
        </div>
      </div>
    </section>

    <!-- 4. Chương Trình Thành Viên CINEVIE Rewards -->
    <section class="rounded-3xl bg-gradient-to-r from-cinema-900 via-cinema-850 to-cinema-900 border border-gray-800 p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
      <div class="space-y-4 max-w-xl">
        <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-cinema-gold/10 text-cinema-gold border border-cinema-gold/30">
          CINEVIE Rewards Club
        </span>
        <h2 class="text-2xl sm:text-3xl font-black text-white">
          Tích Điểm Từng Vé Xem Phim — Đổi Bắp Nước Miễn Phí
        </h2>
        <p class="text-xs sm:text-sm text-gray-300 leading-relaxed">
          Mỗi 100đ thực trả cho vé xem phim đổi được 1 điểm thưởng, dùng để khấu trừ trực tiếp - tối đa 30% để khấu trừ trực tiếp cho những lần đặt vé tiếp theo.
        </p>
      </div>

      <div class="shrink-0 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
        <router-link
          v-if="!authStore.isAuthenticated"
          to="/login"
          class="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-center text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25"
        >
          Đăng Ký Thành Viên Ngay
        </router-link>

        <router-link
          v-else
          to="/profile"
          class="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-center text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 active:scale-95 transition-all shadow-lg"
        >
          Ví Điểm Của Tôi ({{ authStore.userPoints }} pts)
        </router-link>

        <button
          @click="showRewardsModal = true"
          class="w-full sm:w-auto px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-center text-gray-300 bg-gray-800 hover:bg-gray-700 transition-all border border-gray-700 hover:text-white"
        >
          Tìm Hiểu Thêm
        </button>
      </div>
    </section>

    <!-- Modal Popup Thể Lệ Tích Điểm -->
    <div 
      v-if="showRewardsModal" 
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div class="w-full max-w-lg bg-cinema-900 border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto text-xs">
        <div class="flex items-center justify-between border-b border-gray-800 pb-4">
          <div class="flex items-center gap-2.5">
            <Award class="w-6 h-6 text-cinema-gold" />
            <h3 class="text-base font-black text-white">Thể Lệ Tích Điểm CINEVIE Rewards</h3>
          </div>
          <button @click="showRewardsModal = false" class="text-gray-400 hover:text-white p-1 rounded-lg">✕</button>
        </div>

        <div class="space-y-4 text-gray-300 leading-relaxed">
          <div class="p-3.5 rounded-2xl bg-cinema-950 border border-gray-800 space-y-1">
            <div class="font-bold text-white text-sm">1. Quy Tắc Tích Lũy Điểm Thưởng:</div>
            <p class="text-[11px] text-gray-400">
              Mỗi khi đặt vé xem phim thành công qua cổng thanh toán Online, bạn sẽ nhận ngay <b class="text-cinema-gold">1 điểm</b> cho mỗi <b class="text-cinema-gold">100đ</b> trong giá trị đơn đặt vé.
            </p>
          </div>

          <div class="p-3.5 rounded-2xl bg-cinema-950 border border-gray-800 space-y-1">
            <div class="font-bold text-white text-sm">2. Quy Đổi & Sử Dụng Điểm:</div>
            <p class="text-[11px] text-gray-400">
              • Tỷ lệ quy đổi: <b class="text-cinema-gold">1 Điểm = 1 VNĐ</b>.<br />
              • Khi thanh toán các lần đặt vé tiếp theo, bạn có quyền chọn trừ trực tiếp số điểm hiện có vào hóa đơn tiền vé.<br />
              • Điểm thưởng có thể giúp giảm tối đa <b class="text-cinema-gold">30%</b> giá trị đơn đặt vé.
            </p>
          </div>

          <div class="p-3.5 rounded-2xl bg-cinema-950 border border-gray-800 space-y-1">
            <div class="font-bold text-white text-sm">3. Đặc Quyền Sinh Nhật & Nâng Hạng:</div>
            <p class="text-[11px] text-gray-400">
              Thành viên có ngày sinh nhật trong tháng sẽ được tặng ngay voucher <b class="text-cinema-crimson">1 Vé Xem Phim 2D Miễn Phí</b> và 1 phần Combo Bắp Nước ngọt ngào khi đến rạp xem phim.
            </p>
          </div>
        </div>

        <button 
          @click="showRewardsModal = false"
          class="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-cinema-950 bg-cinema-gold hover:brightness-110 active:scale-95 transition-all"
        >
          Đã Hiểu & Đóng Lại
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import dayjs from 'dayjs'
import { 
  Flame, 
  Ticket, 
  Film, 
  Clock, 
  Info, 
  Tv, 
  Volume2, 
  Armchair,
  Award,
  ChevronLeft,
  ChevronRight,
  Search,
  Heart
} from 'lucide-vue-next'

const authStore = useAuthStore()
const movies = ref([])
const favoriteMovieIds = ref([])
const isToggling = ref({})
const loading = ref(true)
const activeTab = ref('Đang chiếu')
const showRewardsModal = ref(false)

// 2. Khai báo ref cho đề mục cha
const moviesSectionRef = ref(null)

// 3. Hàm chuyển trang và cuộn mượt về đầu mục "Lịch Chiếu Phim Tại Rạp"
const changePage = async (page) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return
  currentPage.value = page
  await nextTick()
  moviesSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Hero Banner Slider State
const currentSlideIndex = ref(0)
let sliderTimer = null

// Search & Pagination State (Tối đa 12 phim mỗi trang)
const searchQuery = ref('')
const selectedGenre = ref('')
const currentPage = ref(1)
const itemsPerPage = 12

const formatDate = (d) => d ? dayjs(d).format('DD/MM/YYYY') : ''

// Danh sách các thể loại phim có sẵn
const availableGenres = computed(() => {
  const set = new Set()
  movies.value.forEach(m => {
    if (Array.isArray(m.genres)) {
      m.genres.forEach(g => set.add(g))
    }
  })
  return Array.from(set).sort()
})

// Danh sách 5 phim nổi bật trên Banner: Xếp theo doanh thu 7 ngày gần nhất giảm dần, sau đó ngày khởi chiếu giảm dần
const hotMovies = computed(() => {
  return [...movies.value]
    .sort((a, b) => {
      const revDiff = Number(b.revenue_7d || 0) - Number(a.revenue_7d || 0)
      if (revDiff !== 0) return revDiff
      const dateA = a.release_date ? new Date(a.release_date).getTime() : 0
      const dateB = b.release_date ? new Date(b.release_date).getTime() : 0
      return dateB - dateA
    })
    .slice(0, 5)
})

const nextSlide = () => {
  if (hotMovies.value.length === 0) return
  currentSlideIndex.value = (currentSlideIndex.value + 1) % hotMovies.value.length
}

const prevSlide = () => {
  if (hotMovies.value.length === 0) return
  currentSlideIndex.value = (currentSlideIndex.value - 1 + hotMovies.value.length) % hotMovies.value.length
}

const goToSlide = (idx) => {
  currentSlideIndex.value = idx
}

// Movies Filtering
const nowShowingMovies = computed(() => {
  return movies.value.filter(m => m.status === 'Đang chiếu')
})

const comingSoonMovies = computed(() => {
  return movies.value.filter(m => m.status === 'Sắp chiếu')
})

const filteredTabMovies = computed(() => {
  let baseList = activeTab.value === 'Đang chiếu' ? nowShowingMovies.value : comingSoonMovies.value
  
  if (selectedGenre.value) {
    baseList = baseList.filter(m => Array.isArray(m.genres) && m.genres.includes(selectedGenre.value))
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.trim().toLowerCase()
    baseList = baseList.filter(m => {
      const matchTitle = m.title && m.title.toLowerCase().includes(q)
      const matchActors = Array.isArray(m.actors) && m.actors.some(a => a.toLowerCase().includes(q))
      return matchTitle || matchActors
    })
  }

  return baseList
})

const totalPages = computed(() => {
  return Math.ceil(filteredTabMovies.value.length / itemsPerPage) || 1
})

const paginatedMovies = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredTabMovies.value.slice(start, start + itemsPerPage)
})

const switchTab = (tab) => {
  activeTab.value = tab
  currentPage.value = 1
}

// Favorites Functions
const fetchFavorites = async () => {
  if (!authStore.isAuthenticated) return
  try {
    const res = await api.get('/favorites')
    const list = res.data?.data || res.data || []
    favoriteMovieIds.value = list.map(f => f.movie_id)
  } catch (err) {
    console.error('Lỗi lấy danh sách yêu thích:', err)
  }
}

const isFavorited = (movieId) => {
  return favoriteMovieIds.value.includes(movieId)
}

const handleToggleFavorite = async (movieId) => {
  if (!authStore.isAuthenticated) {
    alert('Vui lòng đăng nhập để lưu phim vào danh sách yêu thích!')
    return
  }
  if (isToggling.value[movieId]) return

  isToggling.value[movieId] = true
  try {
    const res = await api.post(`/favorites/toggle/${movieId}`)
    if (res.data.is_favorite) {
      if (!favoriteMovieIds.value.includes(movieId)) {
        favoriteMovieIds.value.push(movieId)
      }
    } else {
      favoriteMovieIds.value = favoriteMovieIds.value.filter(id => id !== movieId)
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Lỗi thả tim phim')
  } finally {
    isToggling.value[movieId] = false
  }
}

onMounted(async () => {
  try {
    const res = await api.get('/movies?all=true')
    movies.value = res.data?.data || res.data || []
    await fetchFavorites()

    // Khởi động vòng lặp tự động chuyển slide mỗi 6 giây
    sliderTimer = setInterval(() => {
      nextSlide()
    }, 6000)
  } catch (error) {
    console.error('Lỗi lấy danh sách phim:', error)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (sliderTimer) clearInterval(sliderTimer)
})
</script>
