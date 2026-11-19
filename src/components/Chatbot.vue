<template>
  <div class="chatbot-container">
    <!-- Nút hình tròn để mở Chatbot -->
    <button v-if="!isOpen" class="btn btn-danger chat-toggle-btn shadow-lg" @click="isOpen = true">
      💬 <span class="fw-bold">Hỏi AI</span>
    </button>

    <!-- Khung cửa sổ Chat -->
    <div v-else class="chat-window card shadow-lg border-0">
      <!-- Tiêu đề Chat -->
      <div class="card-header bg-danger text-white d-flex justify-content-between align-items-center fw-bold py-3">
        <span>🤖 Trợ lý TICKET-AI</span>
        <button class="btn btn-sm btn-outline-light border-0" @click="isOpen = false">❌</button>
      </div>

      <!-- Khu vực hiển thị tin nhắn -->
      <div class="card-body chat-messages bg-light" ref="chatBox">
        <div v-for="(msg, index) in messages" :key="index" 
             :class="['mb-3 p-2 rounded text-white', msg.sender === 'user' ? 'bg-primary ms-auto' : 'bg-secondary me-auto']"
             style="max-width: 80%; width: fit-content; font-size: 0.95rem;">
          {{ msg.text }}
        </div>
        
        <!-- Hiệu ứng AI đang gõ chữ -->
        <div v-if="isTyping" class="text-muted small fst-italic mb-2">
          AI đang suy nghĩ...
        </div>
      </div>

      <!-- Khu vực nhập tin nhắn -->
      <div class="card-footer bg-white p-2">
        <form @submit.prevent="sendMessage" class="input-group">
          <input v-model="userInput" type="text" class="form-control" placeholder="Hỏi rạp chiếu phim..." :disabled="isTyping">
          <button type="submit" class="btn btn-danger fw-bold" :disabled="isTyping || !userInput.trim()">Gửi</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import api from '../services/api';

const isOpen = ref(false);
const userInput = ref('');
const isTyping = ref(false);
const chatBox = ref(null);

// Lời chào mặc định
const messages = ref([
  { sender: 'ai', text: 'Chào bạn! Mình là AI của rạp. Bạn muốn hỏi phim gì hay giá vé ra sao?' }
]);

const sendMessage = async () => {
  if (!userInput.value.trim()) return;

  // 1. Thêm tin nhắn của user vào mảng
  const question = userInput.value;
  messages.value.push({ sender: 'user', text: question });
  userInput.value = '';
  isTyping.value = true;
  
  scrollToBottom();

  try {
    // 2. Gửi câu hỏi lên API Node.js (Node.js sẽ gửi sang Python)
    const response = await api.post('/chat', { question: question });
    
    // 3. Nhận câu trả lời và hiển thị
    messages.value.push({ sender: 'ai', text: response.data.answer });
  } catch (error) {
    messages.value.push({ sender: 'ai', text: 'Xin lỗi, hệ thống AI đang bảo trì. Vui lòng thử lại sau!' });
  } finally {
    isTyping.value = false;
    scrollToBottom();
  }
};

// Hàm cuộn khung chat xuống dưới cùng khi có tin nhắn mới
const scrollToBottom = async () => {
  await nextTick();
  if (chatBox.value) {
    chatBox.value.scrollTop = chatBox.value.scrollHeight;
  }
};
</script>

<style scoped>
.chatbot-container {
  position: fixed;
  bottom: 25px;
  right: 25px;
  z-index: 9999;
}

.chat-toggle-btn {
  border-radius: 30px;
  padding: 12px 20px;
  font-size: 1.1rem;
}

.chat-window {
  width: 350px;
  height: 500px;
  display: flex;
  flex-direction: column;
  border-radius: 15px;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
</style>