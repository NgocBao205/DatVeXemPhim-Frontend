<template>
  <div class="container mt-4 text-white pb-5">
    <h2 class="text-center text-warning fw-bold mb-4">MÀN HÌNH CHÍNH</h2>
    
    <!-- Hiệu ứng màn hình rạp phim -->
    <div class="screen shadow-lg mx-auto mb-5"></div>

    <div class="row justify-content-center">
      <div class="col-md-8 text-center">
        
        <!-- Chú thích màu ghế -->
        <div class="d-flex justify-content-center gap-4 mb-4 fw-bold">
          <div><div class="seat-legend available"></div> Trống</div>
          <div><div class="seat-legend selected"></div> Đang chọn</div>
          <div><div class="seat-legend booked"></div> Đã bán / Khóa</div>
        </div>

        <!-- Sơ đồ ghế (Demo 5 hàng, mỗi hàng 8 ghế) -->
        <div class="seat-map d-inline-block p-4 bg-dark rounded shadow">
          <div v-for="row in rows" :key="row" class="d-flex justify-content-center mb-2">
            <span class="me-3 fw-bold mt-1" style="width: 20px;">{{ row }}</span>
            <div class="d-flex gap-2">
              <button 
                v-for="col in 8" :key="col"
                class="seat btn btn-sm"
                :class="getSeatClass(`${row}${col}`)"
                @click="toggleSeat(`${row}${col}`)"
                :disabled="isBooked(`${row}${col}`)"
              >
                {{ col }}
              </button>
            </div>
          </div>
        </div>
        
        <!-- Nút Thanh toán -->
        <div class="mt-4" v-if="selectedSeats.length > 0">
          <h4>Ghế đã chọn: <span class="text-warning">{{ selectedSeats.join(', ') }}</span></h4>
          <h4>Tổng tiền: <span class="text-danger">{{ (selectedSeats.length * 75000).toLocaleString() }} đ</span></h4>
          <button class="btn btn-danger btn-lg mt-2 fw-bold" @click="proceedToPayment">
            💳 THANH TOÁN NGAY
          </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { io } from 'socket.io-client';

const route = useRoute();
const movieId = route.params.id; // Lấy ID phim từ URL
const rows = ['A', 'B', 'C', 'D', 'E'];

// Trạng thái ghế
const selectedSeats = ref([]);
const lockedSeats = ref(['C4', 'C5']); // Giả lập dữ liệu từ Backend: Ghế đã có người mua

let socket;

onMounted(() => {
  // Kết nối tới Backend Node.js
  socket = io('http://localhost:5000');
  
  // Lắng nghe tín hiệu có người khác vừa khóa ghế
  socket.on('seatLocked', (seatId) => {
    if (!lockedSeats.value.includes(seatId)) {
      lockedSeats.value.push(seatId);
    }
  });

  // (Thực tế bạn sẽ gọi API lấy danh sách ghế thật ở đây)
});

onUnmounted(() => {
  if (socket) socket.disconnect();
});

// Logic chọn ghế
const toggleSeat = (seatId) => {
  if (lockedSeats.value.includes(seatId)) return;
  
  const index = selectedSeats.value.indexOf(seatId);
  if (index > -1) {
    selectedSeats.value.splice(index, 1); // Bỏ chọn
  } else {
    if (selectedSeats.value.length >= 6) {
      alert("Chỉ được mua tối đa 6 vé 1 lần!");
      return;
    }
    selectedSeats.value.push(seatId); // Chọn ghế
    
    // Bắn tín hiệu cho Backend biết mình đang giữ ghế này
    socket.emit('lockSeat', seatId);
  }
};

// Đổi màu ghế
const getSeatClass = (seatId) => {
  if (lockedSeats.value.includes(seatId)) return 'btn-secondary booked disabled';
  if (selectedSeats.value.includes(seatId)) return 'btn-success selected';
  return 'btn-outline-light available';
};

const isBooked = (seatId) => lockedSeats.value.includes(seatId);

const proceedToPayment = () => {
  alert(`Đang chuyển hướng sang cổng thanh toán ZaloPay cho ${selectedSeats.value.length} vé...`);
  // Gắn logic gọi API thanh toán ở đây
};
</script>

<style scoped>
/* Hiệu ứng màn hình cong */
.screen {
  height: 70px;
  width: 100%;
  max-width: 600px;
  background: #fff;
  transform: perspective(200px) rotateX(-5deg);
  box-shadow: 0 20px 50px rgba(255,255,255,0.2);
  border-radius: 50% 50% 0 0 / 15px 15px 0 0;
}

.seat {
  width: 40px;
  height: 40px;
  border-radius: 8px 8px 4px 4px;
  font-weight: bold;
  transition: all 0.2s;
}

.seat:hover:not(.disabled) {
  transform: scale(1.1);
}

.seat-legend {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  margin-right: 5px;
}
.seat-legend.available { background: transparent; border: 1px solid white; }
.seat-legend.selected { background: #198754; }
.seat-legend.booked { background: #6c757d; }
</style>