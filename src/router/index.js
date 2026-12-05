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
        path: 'movies',
        name: 'Movies',
        component: () => import('../views/Movies.vue')
      },
      {
        path: 'showtimes',
        name: 'Showtimes',
        component: () => import('../views/Showtimes.vue')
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
        component: () => import('../views/Login.vue'),
        meta: { guestOnly: true }
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('../views/Register.vue'),
        meta: { guestOnly: true }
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
    component: () => import('../views/AdminLogin.vue'),
    meta: { guestOnly: true }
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
  },

  // --- NHÁNH 4: TRANG LỖI HỆ THỐNG ---
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('../views/errors/ErrorPage.vue'),
    props: { code: 403 }
  },
  {
    path: '/500',
    name: 'ServerError',
    component: () => import('../views/errors/ErrorPage.vue'),
    props: { code: 500 }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/errors/ErrorPage.vue'),
    props: { code: 404 }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0, behavior: 'smooth' }
    }
  }
})

// Hàm kiểm tra JWT hỏng hoặc đã hết hạn
const isValidJwt = (token) => {
  if (!token || token === 'null' || token === 'undefined') return false
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false
    const payload = JSON.parse(atob(parts[1]))
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return false
    }
    return true
  } catch {
    return false
  }
}

// Navigation Guard
router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const userRaw = localStorage.getItem('user')
  const userRole = localStorage.getItem('userRole')

  let hasValidUser = false
  try {
    const parsedUser = JSON.parse(userRaw || 'null')
    hasValidUser = Boolean(parsedUser && parsedUser.email)
  } catch {
    hasValidUser = false
  }

  const isAuthenticated = isValidJwt(token) && hasValidUser

  // Nếu token hết hạn hoặc dữ liệu phiên lệch pha -> dọn sạch để không kẹt ở guestOnly
  if (!isAuthenticated && (token || userRaw || userRole)) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('userRole')
  }

  // Nếu đã đăng nhập hợp lệ mà cố truy cập /login, /register hoặc /portal-qtv-99x
  if (to.matched.some(record => record.meta.guestOnly) && isAuthenticated) {
    if (to.name === 'AdminLogin') {
      return userRole === 'Admin' ? { path: '/admin/dashboard' } : { name: 'Forbidden' }
    }
    if (userRole === 'Admin') {
      return { path: '/admin/dashboard' }
    }
    if (userRole === 'Staff') {
      return { path: '/staff/pos' }
    }
    return { path: '/' }
  }

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!isAuthenticated) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  }

  if (to.matched.some(record => record.meta.requiresAdmin)) {
    if (!isAuthenticated) {
      return { path: '/portal-qtv-99x', query: { redirect: to.fullPath } }
    }
    if (userRole !== 'Admin') {
      return to.name === 'Forbidden' ? true : { name: 'Forbidden' }
    }
  }

  if (to.matched.some(record => record.meta.requiresStaff)) {
    if (!isAuthenticated) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    if (userRole !== 'Staff' && userRole !== 'Admin') {
      return to.name === 'Forbidden' ? true : { name: 'Forbidden' }
    }
  }

  return true
})

export default router