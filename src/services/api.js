import axios from 'axios';
import router from '../router';

// Khởi tạo một bản sao của Axios với cấu hình mặc định
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    }
});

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
            const isPublicOrLogin = currentPath === '/login' || reqUrl.includes('/auth/login') || reqUrl.includes('/favorites');
            if (!isPublicOrLogin) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('userRole');
                router.push({ path: '/login', query: { redirect: currentPath } });
            }
        }
        // 2. Lỗi 403: Không có quyền truy cập
        else if (status === 403 && currentPath !== '/403') {
            router.push({ name: 'Forbidden' });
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
