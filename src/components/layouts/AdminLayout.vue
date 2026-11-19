<template>
  <div class="d-flex min-vh-100 bg-light">
    <!-- Sidebar dọc cho Admin -->
    <aside class="bg-dark text-white p-4 d-flex flex-column shadow" style="width: 260px;">
      <h3 class="fw-bold text-warning mb-4">🛠️ CINEMA ADMIN</h3>
      
      <ul class="nav flex-column mb-auto">
        <li class="nav-item mb-2">
          <router-link to="/admin/dashboard" class="nav-link text-white bg-primary rounded fw-bold">
            🎬 Quản lý Phim
          </router-link>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-white fw-bold">🎟️ Quản lý Suất chiếu</a>
        </li>
      </ul>

      <!-- Nút đăng xuất ở đáy Sidebar -->
      <button class="btn btn-outline-light mt-auto fw-bold" @click="handleLogout">
        🚪 Đăng xuất
      </button>
    </aside>

    <!-- Nơi nhúng nội dung trang Admin -->
    <main class="flex-grow-1 p-5">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  alert("Đã thoát phiên quản trị!");
  router.push('/portal-qtv-99x'); // Đẩy về lại cổng đăng nhập nội bộ
};
</script>