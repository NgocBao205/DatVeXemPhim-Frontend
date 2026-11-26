import { createRouter, createWebHistory } from 'vue-router'
import CustomerLayout from '../components/layouts/CustomerLayout.vue'
import AdminLayout from '../components/layouts/AdminLayout.vue'

const routes = [
  // --- NHÁNH 1: DÀNH CHO KHÁCH HÀNG & CỘNG ĐỒNG ---
  {
    path: '/',
    component: CustomerLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('../views/Home.vue')
      },
      {
        path: 'about',
        name: 'About',
        component: () => import('../views/About.vue')
      },
      {
        path: 'contact',
        name: 'Contact',
        component: () => import('../views/Contact.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../views/Profile.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'movie/:id',
        name: 'MovieDetail',
        component: () => import('../views/MovieDetail.vue')
      },
      {
        path: 'login',
        name: 'Login',
        component: () => import('../views/Login.vue')
      },
      {
        path: 'booking/:id',
        name: 'Booking',
        component: () => import('../views/Booking.vue')
      },
      {
        path: 'my-tickets',
        name: 'MyTickets',
        component: () => import('../views/MyTickets.vue'),
        meta: { requiresAuth: true }
      }
    ]
  },

  // --- NHÁNH 2: CỔNG BÁN VÉ TẠI QUẦY (STAFF POS) ---
  {
    path: '/staff/pos',
    name: 'StaffPOS',
    component: () => import('../views/StaffPOS.vue'),
    meta: { requiresStaff: true }
  },

  // --- NHÁNH 3: DÀNH CHO QUẢN TRỊ VIÊN ---
  {
    path: '/portal-qtv-99x', 
    name: 'AdminLogin',
    component: () => import('../views/AdminLogin.vue')
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('../views/AdminDashboard.vue')
      },
      {
        path: 'movies',
        name: 'AdminMovies',
        component: () => import('../views/AdminMovies.vue')
      },
      {
        path: 'showtimes',
        name: 'AdminShowtimes',
        component: () => import('../views/AdminShowtimes.vue')
      },
      {
        path: 'rooms',
        name: 'AdminRooms',
        component: () => import('../views/AdminRooms.vue')
      },
      {
        path: 'tickets',
        name: 'AdminTickets',
        component: () => import('../views/AdminTickets.vue')
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('../views/AdminUsers.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Tự động cuộn lên đầu trang mỗi khi chuyển route (Khắc phục Scroll Position Persistence)
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0, behavior: 'smooth' }
    }
  }
})

// Navigation Guard
router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')
  const userRole = localStorage.getItem('userRole')

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!token) {
      alert("Vui lòng đăng nhập để tiếp tục!")
      return '/login'
    }
  }

  if (to.matched.some(record => record.meta.requiresAdmin)) {
    if (userRole === 'Admin') {
      return true
    } else {
      alert("Bạn không có quyền truy cập khu vực quản trị!")
      return '/'
    }
  }

  if (to.matched.some(record => record.meta.requiresStaff)) {
    if (userRole === 'Staff' || userRole === 'Admin') {
      return true
    } else {
      alert("Chỉ nhân viên hoặc quản trị viên mới có thể mở màn hình POS!")
      return '/login'
    }
  }
  
  return true
})

export default router
