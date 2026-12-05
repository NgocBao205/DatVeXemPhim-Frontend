import axios from 'axios';
import router from '../router';
import { useAuthStore } from '../stores/auth';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
    timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 10000,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Dọn dẹp đồng bộ cả localStorage lẫn trạng thái Pinia trên RAM
const clearAuthSession = () => {
    try {
        const authStore = useAuthStore();
        if (typeof authStore.logout === 'function') {
            authStore.logout();
            return;
        }
    } catch (e) {
        // Dự phòng nếu Pinia chưa khởi tạo
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
};

// Request Interceptor: Tự động kẹp Token vào mỗi request nếu user đã đăng nhập
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Response Interceptor: Xử lý lỗi HTTP toàn cục
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const reqUrl = error.config?.url || '';
        const currentPath = router.currentRoute.value.path;

        // 1. Lỗi 401: Hết hạn phiên đăng nhập
        if (status === 401) {
            clearAuthSession();
            const isPublicOrLogin =
                currentPath === '/' ||
                currentPath === '/login' ||
                currentPath === '/register' ||
                reqUrl.includes('/auth/login') ||
                reqUrl.includes('/favorites');
            if (!isPublicOrLogin) {
                router.push({ path: '/login', query: { redirect: currentPath } });
            }
        }
        // 2. Lỗi 403: Không có quyền truy cập
        else if (status === 403) {
            const isAdminContext = currentPath.startsWith('/admin') || reqUrl.includes('/admin');

            if (isAdminContext) {
                // Chỉ đẩy sang trang 403 khi truy cập khu vực hoặc API quản trị
                if (currentPath !== '/403') {
                    router.push({ name: 'Forbidden' });
                }
            } else if (reqUrl.includes('/favorites')) {
                // Gỡ phiên cũ nếu token bị từ chối sau khi reset DB, tránh kẹt vòng lặp 403 ở Trang chủ
                const role = (localStorage.getItem('userRole') || '').toUpperCase();
                if (!role.includes('ADMIN')) {
                    clearAuthSession();
                }
            }
        }
        // 3. Lỗi 404: Không tìm thấy tài nguyên trên trang chi tiết
        else if (status === 404 && (currentPath.startsWith('/movie/') || currentPath.startsWith('/booking/'))) {
            router.replace({ name: 'NotFound' });
        }
        // 4. Lỗi 500, 502, 503 hoặc mất kết nối mạng
        else if (!error.response || [500, 502, 503].includes(status)) {
            console.error('Lỗi kết nối hoặc máy chủ:', error.message);
        }

        return Promise.reject(error);
    }
);

export default api;