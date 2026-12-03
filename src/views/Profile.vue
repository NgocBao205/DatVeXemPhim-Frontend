<template>
  <div ref="profileTopRef" class="max-w-4xl mx-auto space-y-8 py-6 scroll-mt-24">
    <!-- Header -->
    <div class="border-b border-gray-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <span class="text-xs font-bold uppercase tracking-widest text-cinema-gold">Hồ Sơ Thành Viên</span>
        <h1 class="text-2xl font-black text-white flex items-center gap-2 mt-1">
          <UserCircle class="w-6 h-6 text-cinema-crimson" />
          {{
            activeMode === 'edit-profile'
              ? 'Cập Nhật Thông Tin Cá Nhân'
              : activeMode === 'change-password'
                ? 'Đổi Mật Khẩu Tài Khoản'
                : 'Thông Tin Cá Nhân & Điểm Tích Lũy'
          }}
        </h1>
      </div>

      <!-- Nút quay về trang Profile chính khi đang ở form chỉnh sửa / đổi mật khẩu -->
      <button
        v-if="activeMode !== 'overview'"
        type="button"
        @click="returnToOverview"
        class="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-gray-200 bg-cinema-900 hover:bg-gray-800 border border-gray-700 transition-all"
      >
        <ArrowLeft class="w-4 h-4 text-cinema-gold" />
        <span>Quay lại trang Profile</span>
      </button>
    </div>

    <!-- Thông báo thành công sau khi lưu thông tin / đổi mật khẩu / đổi avatar -->
    <div
      v-if="globalSuccessMessage"
      class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-emerald-400 text-xs shadow-lg"
    >
      <div class="flex items-center gap-2.5">
        <CheckCircle2 class="w-5 h-5 shrink-0 text-emerald-400" />
        <span class="font-semibold">{{ globalSuccessMessage }}</span>
      </div>
      <button
        type="button"
        @click="globalSuccessMessage = ''"
        class="p-1 rounded-lg text-emerald-400/70 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors"
        aria-label="Đóng thông báo"
      >
        <X class="w-4 h-4" />
      </button>
    </div>

    <!-- =================================================================== -->
    <!-- CHẾ ĐỘ 1: GIAO DIỆN TRANG PROFILE GỐC                               -->
    <!-- =================================================================== -->
    <template v-if="activeMode === 'overview'">
      <!-- Profile Overview Card -->
      <div class="p-6 sm:p-8 rounded-3xl bg-cinema-900 border border-gray-800 shadow-2xl flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <!-- Avatar with initials or photo + Upload Button -->
        <div class="relative group w-24 h-24 shrink-0">
          <div class="w-full h-full rounded-2xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold p-1 shadow-xl">
            <div class="w-full h-full rounded-2xl bg-cinema-950 flex items-center justify-center overflow-hidden relative">
              <img v-if="user.avatar_url" :src="user.avatar_url" alt="Avatar" class="w-full h-full object-cover" />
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
            type="button"
            @click="triggerAvatarUpload"
            :disabled="uploadingAvatar"
            title="Đổi ảnh đại diện"
            class="absolute -bottom-1.5 -right-1.5 p-2 rounded-xl bg-cinema-900 hover:bg-cinema-800 border border-gray-700 hover:border-cinema-gold text-gray-300 hover:text-cinema-gold shadow-lg transition-all active:scale-90"
          >
            <Camera class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Info Details -->
        <div class="flex-grow space-y-3 text-center sm:text-left w-full">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 class="text-xl font-black text-white">{{ user.full_name }}</h2>
              </div>
              <p class="text-xs text-gray-400 font-mono mt-0.5">{{ user.email }}</p>
            </div>

            <!-- 2 Nút thao tác: Đổi Thông Tin & Đổi Mật Khẩu -->
            <div class="flex flex-wrap items-center justify-center sm:justify-start lg:justify-end gap-2">
              <button
                type="button"
                @click="openEditProfile"
                class="px-3.5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-md shadow-cinema-crimson/20 flex items-center gap-1.5"
              >
                <Pencil class="w-3.5 h-3.5" />
                <span>Đổi Thông Tin</span>
              </button>

              <button
                type="button"
                @click="openChangePassword"
                class="px-3.5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-200 bg-cinema-950 hover:bg-gray-800 border border-gray-700 hover:border-cinema-gold transition-all active:scale-95 flex items-center gap-1.5"
              >
                <Lock class="w-3.5 h-3.5 text-cinema-gold" />
                <span>Đổi Mật Khẩu</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-[auto_1fr_1fr] gap-3 pt-2 text-xs">
  <div
    class="p-3 px-4 rounded-xl border whitespace-nowrap transition-all shadow-lg"
    :class="{
      'bg-gradient-to-br from-amber-500/15 via-cinema-950 to-cinema-950 border-amber-500/40 shadow-amber-500/10': user.role === 'Admin',
      'bg-gradient-to-br from-blue-500/15 via-cinema-950 to-cinema-950 border-blue-500/40 shadow-blue-500/10': user.role === 'Staff',
      'bg-gradient-to-br from-emerald-500/15 via-cinema-950 to-cinema-950 border-emerald-500/40 shadow-emerald-500/10': !user.role || user.role === 'Customer'
    }"
  >
    <span
      class="font-bold uppercase text-[10px] block"
      :class="{
        'text-amber-300/80': user.role === 'Admin',
        'text-blue-300/80': user.role === 'Staff',
        'text-emerald-300/80': !user.role || user.role === 'Customer'
      }"
    >
      Hạng tài khoản
    </span>
    <div class="flex items-center justify-center sm:justify-start gap-2 mt-0.5">
      <span
        class="w-2 h-2 rounded-full shrink-0"
        :class="{
          'bg-amber-400 shadow-[0_0_8px_#fbbf24]': user.role === 'Admin',
          'bg-blue-400 shadow-[0_0_8px_#60a5fa]': user.role === 'Staff',
          'bg-emerald-400 shadow-[0_0_8px_#34d399]': !user.role || user.role === 'Customer'
        }"
      ></span>
      <span
        class="font-mono font-black text-sm uppercase tracking-wider"
        :class="{
          'text-amber-400': user.role === 'Admin',
          'text-blue-400': user.role === 'Staff',
          'text-emerald-400': !user.role || user.role === 'Customer'
        }"
      >
        {{ user.role || 'Customer' }}
      </span>
    </div>
  </div>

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
          <router-link
            to="/"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-cinema-gold border border-cinema-gold/30 hover:bg-cinema-gold/10 transition-all"
          >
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
    </template>

    <!-- =================================================================== -->
    <!-- CHẾ ĐỘ 2: FORM ĐỔI THÔNG TIN CÁ NHÂN (GIAO DIỆN THẺ RỘNG KIỂU MỚI)   -->
    <!-- =================================================================== -->
    <div
      v-else-if="activeMode === 'edit-profile'"
      class="p-6 sm:p-8 rounded-3xl bg-cinema-900 border border-gray-800 shadow-2xl space-y-6"
    >
      <div class="border-b border-gray-800 pb-4">
        <h2 class="text-lg font-black text-white flex items-center gap-2">
          <Pencil class="w-5 h-5 text-cinema-gold" />
          Chỉnh Sửa Thông Tin Hồ Sơ
        </h2>
        <p class="text-xs text-gray-400 mt-1">
          Cập nhật họ tên, số điện thoại hoặc ngày sinh của bạn. Nhấn "Lưu Thay Đổi" để hoàn tất.
        </p>
      </div>

      <!-- Thông báo lỗi -->
      <div
        v-if="formError"
        class="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-xs"
      >
        <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ formError }}</span>
      </div>

      <form @submit.prevent="handleUpdateProfile" class="space-y-4 text-xs">
        <!-- Email (Chỉ đọc) -->
        <div>
          <label class="block font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Địa chỉ Email (Không thể thay đổi)
          </label>
          <input
            :value="user.email"
            type="email"
            disabled
            class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/50 border border-gray-800 text-gray-500 font-mono cursor-not-allowed"
          />
        </div>

        <!-- Họ và tên -->
        <div>
          <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
            Họ và tên <span class="text-cinema-crimson">*</span>
          </label>
          <input
            v-model="profileForm.full_name"
            @input="formError = ''"
            type="text"
            required
            placeholder="Nhập họ và tên của bạn"
            class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
          />
        </div>

        <!-- Số điện thoại & Ngày sinh -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Số điện thoại
            </label>
            <input
              v-model="profileForm.phone"
              @input="formError = ''"
              type="tel"
              placeholder="0912345678"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 font-mono focus:outline-none focus:border-cinema-gold transition-all"
            />
          </div>

          <div>
            <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
              Ngày sinh
            </label>
            <input
              v-model="profileForm.date_of_birth"
              @input="formError = ''"
              type="date"
              :max="maxBirthDate"
              class="w-full px-4 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white font-mono focus:outline-none focus:border-cinema-gold transition-all"
            />
          </div>
        </div>

        <!-- Nút hành động -->
        <div class="pt-4 border-t border-gray-800 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            @click="returnToOverview"
            :disabled="savingProfile"
            class="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-300 bg-gray-800 hover:bg-gray-700 transition-all"
          >
            Hủy Bỏ
          </button>

          <button
            type="submit"
            :disabled="savingProfile"
            class="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Loader2 v-if="savingProfile" class="w-4 h-4 animate-spin" />
            <Save v-else class="w-4 h-4" />
            <span>{{ savingProfile ? 'Đang lưu...' : 'Lưu Thay Đổi' }}</span>
          </button>
        </div>
      </form>
    </div>

    <!-- =================================================================== -->
    <!-- CHẾ ĐỘ 3: FORM ĐỔI MẬT KHẨU (GIAO DIỆN THẺ RỘNG + NÚT CON MẮT)       -->
    <!-- =================================================================== -->
    <div
      v-else-if="activeMode === 'change-password'"
      class="p-6 sm:p-8 rounded-3xl bg-cinema-900 border border-gray-800 shadow-2xl space-y-6"
    >
      <div class="border-b border-gray-800 pb-4">
        <h2 class="text-lg font-black text-white flex items-center gap-2">
          <Lock class="w-5 h-5 text-cinema-gold" />
          Đổi Mật Khẩu Bảo Mật
        </h2>
        <p class="text-xs text-gray-400 mt-1">
          Mật khẩu mới phải có tối thiểu 8 ký tự và bao gồm ít nhất 1 ký tự đặc biệt (!, @, #, $, %,...).
        </p>
      </div>

      <!-- Thông báo lỗi -->
      <div
        v-if="formError"
        class="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-red-400 text-xs"
      >
        <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ formError }}</span>
      </div>

      <form @submit.prevent="handleChangePassword" class="space-y-4 text-xs">
        <!-- 1. Mật khẩu hiện tại + Con mắt -->
        <div>
          <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
            Mật khẩu hiện tại <span class="text-cinema-crimson">*</span>
          </label>
          <div class="relative">
            <input
              v-model="pwdForm.current_password"
              @input="formError = ''"
              :type="showCurrentPassword ? 'text' : 'password'"
              required
              placeholder="Nhập mật khẩu hiện tại"
              class="w-full pl-4 pr-11 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
            <button
              type="button"
              @click="showCurrentPassword = !showCurrentPassword"
              :aria-label="showCurrentPassword ? 'Ẩn mật khẩu hiện tại' : 'Hiện mật khẩu hiện tại'"
              class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-cinema-gold transition-colors focus:outline-none"
            >
              <EyeOff v-if="showCurrentPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- 2. Mật khẩu mới + Con mắt -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block font-bold uppercase tracking-wider text-gray-300">
              Mật khẩu mới <span class="text-cinema-crimson">*</span>
            </label>
            <span class="text-[10px] text-gray-400">≥ 8 ký tự & có ký tự đặc biệt</span>
          </div>
          <div class="relative">
            <input
              v-model="pwdForm.new_password"
              @input="formError = ''"
              :type="showNewPassword ? 'text' : 'password'"
              required
              placeholder="Nhập mật khẩu mới"
              class="w-full pl-4 pr-11 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
            <button
              type="button"
              @click="showNewPassword = !showNewPassword"
              :aria-label="showNewPassword ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'"
              class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-cinema-gold transition-colors focus:outline-none"
            >
              <EyeOff v-if="showNewPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- 3. Xác nhận mật khẩu mới + Con mắt -->
        <div>
          <label class="block font-bold uppercase tracking-wider text-gray-300 mb-1.5">
            Xác nhận mật khẩu mới <span class="text-cinema-crimson">*</span>
          </label>
          <div class="relative">
            <input
              v-model="pwdForm.confirm_password"
              @input="formError = ''"
              :type="showConfirmPassword ? 'text' : 'password'"
              required
              placeholder="Nhập lại mật khẩu mới"
              class="w-full pl-4 pr-11 py-2.5 rounded-xl bg-cinema-950/80 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-cinema-gold transition-all"
            />
            <button
              type="button"
              @click="showConfirmPassword = !showConfirmPassword"
              :aria-label="showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'"
              class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-cinema-gold transition-colors focus:outline-none"
            >
              <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Nút hành động -->
        <div class="pt-4 border-t border-gray-800 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            @click="returnToOverview"
            :disabled="savingPwd"
            class="w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-300 bg-gray-800 hover:bg-gray-700 transition-all"
          >
            Hủy Bỏ
          </button>

          <button
            type="submit"
            :disabled="savingPwd"
            class="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cinema-crimson to-cinema-gold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-cinema-crimson/25 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Loader2 v-if="savingPwd" class="w-4 h-4 animate-spin" />
            <span>{{ savingPwd ? 'Đang xác nhận...' : 'Xác Nhận Đổi Mật Khẩu' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive, nextTick, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import dayjs from 'dayjs'
import {
  UserCircle,
  Award,
  Ticket,
  ArrowRight,
  Heart,
  Trash2,
  Pencil,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  Camera,
  Loader2
} from 'lucide-vue-next'
import api from '../services/api'

const authStore = useAuthStore()
const user = computed(() => authStore.user || {})
const profileTopRef = ref(null)

// Chế độ hiển thị: 'overview' | 'edit-profile' | 'change-password'
const activeMode = ref('overview')
const isToggling = ref({})
const globalSuccessMessage = ref('')
const formError = ref('')

const favorites = ref([])
const loadingFavorites = ref(false)

// Profile Edit State
const savingProfile = ref(false)
const profileForm = reactive({
  full_name: '',
  phone: '',
  date_of_birth: ''
})

// Change Password State & Con mắt ẩn/hiện mật khẩu
const savingPwd = ref(false)
const pwdForm = reactive({
  current_password: '',
  new_password: '',
  confirm_password: ''
})
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const maxBirthDate = computed(() => dayjs().subtract(6, 'year').format('YYYY-MM-DD'))
const formatDate = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '')

const scrollToTop = async () => {
  await nextTick()
  profileTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const returnToOverview = async () => {
  formError.value = ''
  activeMode.value = 'overview'
  await scrollToTop()
}

const openEditProfile = async () => {
  formError.value = ''
  globalSuccessMessage.value = ''
  if (authStore.user) {
    profileForm.full_name = authStore.user.full_name || ''
    profileForm.phone = authStore.user.phone || ''
    profileForm.date_of_birth = authStore.user.date_of_birth
      ? dayjs(authStore.user.date_of_birth).format('YYYY-MM-DD')
      : ''
  }
  activeMode.value = 'edit-profile'
  await scrollToTop()
}

const openChangePassword = async () => {
  formError.value = ''
  globalSuccessMessage.value = ''
  pwdForm.current_password = ''
  pwdForm.new_password = ''
  pwdForm.confirm_password = ''
  showCurrentPassword.value = false
  showNewPassword.value = false
  showConfirmPassword.value = false
  activeMode.value = 'change-password'
  await scrollToTop()
}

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
  formError.value = ''

  const trimmedName = profileForm.full_name.trim()
  const trimmedPhone = (profileForm.phone || '').trim()

  if (trimmedName.length < 2) {
    formError.value = 'Họ và tên phải có ít nhất 2 ký tự.'
    return
  }

  if (trimmedPhone) {
    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/
    if (!phoneRegex.test(trimmedPhone)) {
      formError.value = 'Số điện thoại không đúng định dạng 10 chữ số (Ví dụ: 0912345678).'
      return
    }
  }

  if (profileForm.date_of_birth) {
    const birth = dayjs(profileForm.date_of_birth)
    const today = dayjs()
    if (birth.isAfter(today)) {
      formError.value = 'Ngày sinh không thể nằm trong tương lai.'
      return
    }
    if (today.diff(birth, 'year') < 6) {
      formError.value = 'Thành viên phải từ đủ 6 tuổi trở lên.'
      return
    }
  }

  savingProfile.value = true
  try {
    const payload = {
      full_name: trimmedName,
      phone: trimmedPhone,
      date_of_birth: profileForm.date_of_birth
    }
    const res = await api.put('/auth/profile', payload)
    const updatedUser = res.data?.user || { ...(authStore.user || {}), ...payload }
    authStore.user = updatedUser
    localStorage.setItem('user', JSON.stringify(updatedUser))

    globalSuccessMessage.value = res.data?.message || 'Cập nhật thông tin cá nhân thành công!'
    activeMode.value = 'overview'
    await scrollToTop()
  } catch (err) {
    formError.value = err.response?.data?.message || 'Lỗi cập nhật thông tin!'
  } finally {
    savingProfile.value = false
  }
}

const handleChangePassword = async () => {
  formError.value = ''

  if (!pwdForm.current_password) {
    formError.value = 'Vui lòng nhập mật khẩu hiện tại.'
    return
  }

  if (pwdForm.new_password.length < 8) {
    formError.value = 'Mật khẩu mới phải chứa ít nhất 8 ký tự.'
    return
  }

  const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
  if (!specialCharRegex.test(pwdForm.new_password)) {
    formError.value = 'Mật khẩu mới phải chứa ít nhất 1 ký tự đặc biệt (!, @, #, $, %,...).'
    return
  }

  if (pwdForm.new_password === pwdForm.current_password) {
    formError.value = 'Mật khẩu mới không được trùng với mật khẩu hiện tại.'
    return
  }

  if (pwdForm.new_password !== pwdForm.confirm_password) {
    formError.value = 'Mật khẩu xác nhận không trùng khớp.'
    return
  }

  savingPwd.value = true
  try {
    const res = await api.put('/auth/change-password', {
      current_password: pwdForm.current_password,
      new_password: pwdForm.new_password
    })

    pwdForm.current_password = ''
    pwdForm.new_password = ''
    pwdForm.confirm_password = ''
    showCurrentPassword.value = false
    showNewPassword.value = false
    showConfirmPassword.value = false

    globalSuccessMessage.value = res.data?.message || 'Đổi mật khẩu thành công!'
    activeMode.value = 'overview'
    await scrollToTop()
  } catch (err) {
    formError.value = err.response?.data?.message || 'Lỗi đổi mật khẩu!'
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
    globalSuccessMessage.value = 'Cập nhật ảnh đại diện thành công!'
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