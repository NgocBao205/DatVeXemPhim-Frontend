import { defineStore } from 'pinia'
import api from '../services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
    userRole: localStorage.getItem('userRole') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user?.email),
    isAdmin: (state) => state.userRole === 'Admin',
    isStaff: (state) => state.userRole === 'Staff' || state.userRole === 'Admin',
    userName: (state) => state.user?.full_name || 'Khách hàng',
    userAvatar: (state) => state.user?.avatar_url || null,
    userPoints: (state) => state.user?.loyalty_points || 0,
  },

  actions: {
    async login(email, password, portal = 'client') {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/auth/login', { email, password, portal })
        const { token, user } = response.data
        
        this.token = token
        this.user = user
        this.userRole = user.role

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        localStorage.setItem('userRole', user.role)
        
        return { success: true, user }
      } catch (err) {
        this.error = err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại.'
        return { 
          success: false, 
          error: this.error,
          role: err.response?.data?.role || null 
        }
      } finally {
        this.loading = false
      }
    },

    async register(userData) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/auth/register', userData)
        return { success: true, message: response.data.message }
      } catch (err) {
        this.error = err.response?.data?.message || 'Đăng ký tài khoản không thành công'
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.user = null
      this.token = null
      this.userRole = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('userRole')
    }
  }
})
