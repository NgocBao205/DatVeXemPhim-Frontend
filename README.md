# 🎬 Cinevie — Hệ Thống Đặt Vé Xem Phim Trực Tuyến

![Vue.js](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?style=for-the-badge&logo=socket.io&logoColor=white)

**Cinevie** là ứng dụng web đặt vé xem phim trực tuyến hiện đại, cung cấp trải nghiệm đặt vé thời gian thực, thanh toán tự động qua mã VietQR, trợ lý ảo AI tư vấn phim thông minh cùng hệ thống quản trị vận hành rạp toàn diện.

---

## ✨ Tính Năng Nổi Bật

### 🎟️ Phân Hệ Khách Hàng (Customer Portal)

- **Khám phá & Tra cứu phim (`Home.vue`, `Movies.vue`, `MovieDetail.vue`):**
  - Banner trình chiếu Top 5 phim nổi bật nhất dựa trên doanh thu 7 ngày gần nhất.
  - Lọc phim thông minh theo trạng thái (_Đang chiếu_, _Sắp chiếu_, _Yêu thích_), thể loại và phân loại độ tuổi (`P`, `K`, `T13`, `T16`, `T18`).
  - Xem trailer YouTube trực tiếp, theo dõi tiến trình chiếu và tra cứu lịch chiếu chi tiết theo ngày.
- **Đặt vé & Thanh toán thời gian thực (`Booking.vue`):**
  - Sơ đồ ghế ngồi trực quan hỗ trợ đa dạng hạng ghế (`Standard`, `VIP`, `Couple`).
  - **Chống trùng ghế (Anti-Race Condition):** Khóa ghế tạm thời 5 phút thông qua Redis kết hợp đồng bộ trạng thái tức thì qua **Socket.IO**.
  - **Hệ thống tích điểm _Cinevie Rewards_:** Quy đổi điểm thưởng trực tiếp trên hóa đơn (giảm tối đa 30% giá trị đơn hàng) và tự động tích lũy 5% giá trị vé sau khi thanh toán.
  - **Thanh toán tự động:** Tích hợp tạo mã **VietQR (Napas 247)** tự động điền số tiền và nội dung chuyển khoản, tự động xác nhận vé ngay khi giao dịch thành công.
- **Quản lý vé & Hồ sơ cá nhân (`MyTickets.vue`, `Profile.vue`):**
  - Lưu trữ vé điện tử kèm mã **QR Code** để soát vé nhanh tại rạp.
  - Quản lý thông tin cá nhân, tải ảnh đại diện, đổi mật khẩu và lưu danh sách phim yêu thích.
- **Cộng đồng đánh giá & AI Spoiler Shield (`ReviewCommentItem.vue`):**
  - Chỉ cho phép khách hàng đã mua vé và xem phim gửi đánh giá (mỗi tài khoản 1 đánh giá/phim, hỗ trợ chỉnh sửa).
  - Hệ thống thảo luận lồng nhau nhiều cấp, tự động phát hiện và làm mờ nội dung tiết lộ cốt truyện (**AI Spoiler Shield**).
- **Trợ lý ảo Cinevie AI (`Chatbot.vue`):**
  - Hỗ trợ tư vấn lịch chiếu, gợi ý phim theo sở thích 24/7 cho thành viên đăng nhập, hỗ trợ hiển thị thẻ phim tương tác trực tiếp trong khung chat.

### 🛠️ Phân Hệ Quản Trị & Vận Hành (Admin & Staff Portal)

- **Dashboard & Giám sát hệ thống (`AdminDashboard.vue`):**
  - Thống kê KPI doanh thu, số vé bán ra, tỷ lệ lấp đầy phòng chiếu và hiệu suất của nhân viên tại quầy.
  - Trực quan hóa dữ liệu bằng **Chart.js** (biểu đồ doanh thu 7 ngày, thị phần doanh thu theo phim).
  - **Live Health Check:** Giám sát trạng thái hoạt động thời gian thực của PostgreSQL (Supabase), Upstash Redis, Python AI/Groq và Socket.IO.
- **Quản lý phim (`AdminMovies.vue`):**
  - Tích hợp **TMDB API** cho phép tìm kiếm và nhập tự động toàn bộ thông tin phim (poster, banner, trailer, mô tả, thể loại) chỉ bằng một cú nhấp chuột.
- **Xếp lịch chiếu thông minh (`AdminShowtimes.vue`):**
  - Tạo suất chiếu đơn lẻ hoặc tự động tạo hàng loạt suất chiếu trong ngày (tự động tính thời lượng phim + 30 phút dọn dẹp phòng chiếu và kiểm tra trùng lịch).
- **Thiết kế sơ đồ phòng chiếu (`AdminRooms.vue`):**
  - Trình chỉnh sửa sơ đồ ghế trực quan: cấu hình loại ghế theo từng ghế hoặc toàn bộ hàng, bật/tắt trạng thái bảo trì ghế.
- **Quản lý đơn vé, Người dùng & Bán vé tại quầy (`AdminTickets.vue`, `AdminUsers.vue`, `StaffPOS.vue`):**
  - Tra cứu, lọc đơn đặt vé, phân quyền tài khoản (`Customer`, `Staff`, `Admin`) và khóa/mở khóa người dùng.

---

## 🏗️ Công Nghệ Sử Dụng

| Nhóm công nghệ          | Thư viện / Công cụ                      | Mục đích sử dụng                                                   |
| :---------------------- | :-------------------------------------- | :----------------------------------------------------------------- |
| **Core Framework**      | Vue 3 (`<script setup>`), Vite          | Xây dựng giao diện SPA hiệu năng cao                               |
| **Styling & Icons**     | Tailwind CSS, `lucide-vue-next`         | Thiết kế giao diện Responsive phong cách rạp chiếu tối giản        |
| **State & Routing**     | Pinia 4, Vue Router 5                   | Quản lý phiên đăng nhập, điểm thưởng & bảo vệ route theo JWT/Role  |
| **Networking**          | Axios, `socket.io-client`               | Giao tiếp REST API & đồng bộ ghế ngồi thời gian thực               |
| **Data Visualization**  | Chart.js (`vue-chartjs`)                | Vẽ biểu đồ thống kê doanh thu, thị phần phim                       |
| **Tích hợp & Tiện ích** | Google OAuth, TMDB API, VietQR, `dayjs` | Đăng nhập Google, lấy dữ liệu phim, thanh toán QR, xử lý thời gian |

---

## 📂 Cấu Trúc Thư Mục

```text
src/
├── assets/                 # Tài nguyên tĩnh (hình ảnh, svg)
├── components/             # Các thành phần giao diện tái sử dụng
│   ├── layouts/            # Khung giao diện chính theo vai trò
│   │   ├── AdminLayout.vue    # Layout khu vực quản trị & nhân viên
│   │   └── CustomerLayout.vue # Layout khu vực khách hàng
│   ├── Chatbot.vue         # Trợ lý ảo AI hỗ trợ khách hàng
│   ├── CinemaPosterWall.vue # Tường poster phim trang trí
│   └── ReviewCommentItem.vue # Component hiển thị đánh giá & bình luận lồng nhau
├── router/                 # Cấu hình định tuyến & Navigation Guards
│   └── index.js            # Kiểm tra hạn JWT và phân quyền Customer / Staff / Admin
├── services/               # Cấu hình gọi API
│   └── api.js              # Axios instance, tự động gắn Token & xử lý lỗi HTTP tập trung
├── stores/                 # Quản lý State toàn cục (Pinia)
│   └── auth.js             # Lưu trữ thông tin User, Token và điểm thưởng
├── views/                  # Các trang chức năng chính
│   ├── errors/             # Trang hiển thị lỗi (ErrorPage.vue)
│   ├── About.vue           # Giới thiệu hệ thống
│   ├── AdminDashboard.vue  # Dashboard thống kê & giám sát hệ thống
│   ├── AdminLogin.vue      # Đăng nhập cổng quản trị
│   ├── AdminMovies.vue     # Quản lý phim & nhập dữ liệu TMDB
│   ├── AdminRooms.vue      # Quản lý phòng chiếu & sơ đồ ghế
│   ├── AdminShowtimes.vue  # Xếp lịch chiếu đơn lẻ & hàng loạt
│   ├── AdminTickets.vue    # Quản lý đơn đặt vé
│   ├── AdminUsers.vue      # Quản lý người dùng & phân quyền
│   ├── Booking.vue         # Chọn ghế, áp điểm thưởng & thanh toán VietQR
│   ├── Contact.vue         # Trang liên hệ
│   ├── Home.vue            # Trang chủ
│   ├── Login.vue           # Đăng nhập (Email/Password & Google OAuth)
│   ├── MovieDetail.vue     # Chi tiết phim, lịch chiếu & đánh giá
│   ├── Movies.vue          # Danh sách phim
│   ├── MyTickets.vue       # Quản lý vé đã đặt & mã QR check-in
│   ├── Profile.vue         # Hồ sơ cá nhân & phim yêu thích
│   ├── Register.vue        # Đăng ký tài khoản
│   ├── Showtimes.vue       # Lịch chiếu theo ngày/rạp
│   └── StaffPOS.vue        # Giao diện bán vé tại quầy dành cho nhân viên
├── App.vue                 # Component gốc
├── main.js                 # Điểm khởi chạy ứng dụng
└── style.css               # Cấu hình Tailwind CSS & style toàn cục
```

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án

### 1. Yêu cầu môi trường

- **Node.js:** Phiên bản `18.x` trở lên.
- **Trình quản lý gói:** `npm` hoặc `yarn`.
- **Backend Server:** Đảm bảo dịch vụ Backend API và Socket.IO của CINEVIE đang hoạt động.

### 2. Cài đặt thư viện

Clone repository và cài đặt các gói phụ thuộc:

```bash
git clone <repository-url>
cd frontend-vue
npm install
```

### 3. Cấu hình biến môi trường

Tạo tệp `.env` tại thư mục gốc của dự án và khai báo các biến sau:

```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Kết nối Backend & Realtime
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_API_TIMEOUT=10000

# Xác thực Google OAuth
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Đường dẫn cổng đăng nhập quản trị
VITE_ADMIN_PORTAL_PATH=/admin-portal

# Dịch vụ tạo ảnh QR vé
VITE_QR_API_URL=https://api.qrserver.com/v1/create-qr-code/
```

### 4. Khởi chạy môi trường phát triển (Development)

```bash
npm run dev
```

Ứng dụng sẽ chạy mặc định tại địa chỉ: `http://localhost:5173`.

### 5. Đóng gói cho môi trường Production

```bash
npm run build
```

Mã nguồn sau khi biên dịch sẽ được xuất ra thư mục `dist/`.

---

## 🔐 Ghi Chú Về Phân Quyền & Bảo Mật

- **Xác thực JWT:** Token được lưu tại `localStorage` và tự động giải mã để kiểm tra thời hạn (`exp`) trước mỗi lần chuyển trang thông qua Vue Router Guard.
- **Cổng quản trị ẩn:** Trang đăng nhập dành cho Quản trị viên và Nhân viên được tách biệt tại đường dẫn `/portal-internal-auth` nhằm hạn chế truy cập trái phép từ giao diện khách hàng.
