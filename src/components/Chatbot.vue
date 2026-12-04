<template>
  <div v-if="authStore.isAuthenticated" class="fixed bottom-6 right-6 z-50">
    <!-- Chat Toggle Button -->
    <button 
      @click="isOpen = !isOpen" 
      class="w-14 h-14 rounded-full bg-gradient-to-tr from-cinema-crimson to-cinema-gold text-white flex items-center justify-center shadow-xl shadow-cinema-crimson/30 hover:scale-110 active:scale-95 transition-all duration-200 border-2 border-white/20"
      title="Trợ lý AI CINEVIE"
    >
      <Bot v-if="!isOpen" class="w-6 h-6" />
      <X v-else class="w-6 h-6" />
    </button>

    <!-- Chat Dialog Window -->
    <div 
      v-if="isOpen" 
      class="absolute bottom-16 right-0 w-[360px] sm:w-[400px] h-[520px] bg-cinema-900/95 backdrop-blur-2xl border border-gray-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200"
    >
      <!-- Chat Header -->
      <div class="p-4 bg-cinema-950/90 border-b border-gray-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-cinema-crimson to-cinema-gold flex items-center justify-center text-white shadow-md">
            <Bot class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-sm font-black text-white">Trợ lý AI CINEVIE</h4>
            <div class="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Sẵn sàng hỗ trợ 24/7
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1">
          <button
            @click="clearChat"
            class="text-gray-400 hover:text-red-400 hover:bg-gray-800/80 p-1.5 rounded-lg transition-colors"
            title="Làm mới cuộc trò chuyện"
          >
            <Trash2 class="w-4 h-4" />
          </button>
          <button
            @click="isOpen = false"
            class="text-gray-400 hover:text-white hover:bg-gray-800/80 p-1.5 rounded-lg transition-colors"
            title="Đóng hộp thoại"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Messages Stream / Empty Waiting Screen -->
      <div class="flex-grow p-4 overflow-y-auto flex flex-col text-xs" ref="chatContainer">
        <div 
          v-if="messages.length === 0 && !loading" 
          class="my-auto flex flex-col items-center text-center px-3 py-4 space-y-4"
        >
          <div class="w-14 h-14 rounded-2xl bg-cinema-950/90 border border-gray-800 shadow-lg flex items-center justify-center text-cinema-crimson">
            <Bot class="w-7 h-7" />
          </div>

          <div class="space-y-1.5">
            <h5 class="text-sm font-bold text-white">Xin chào {{ authStore.userName }}! Tôi có thể giúp gì cho bạn?</h5>
            <p class="text-xs text-gray-400 leading-relaxed max-w-[270px] mx-auto">
              Hỏi tôi về lịch chiếu phim hôm nay, giá vé, hoặc gợi ý phim hay đang chiếu tại rạp CINEVIE.
            </p>
          </div>

          <div class="flex flex-col items-center gap-2 w-full pt-1">
            <button
              v-for="(item, idx) in quickSuggestions"
              :key="idx"
              type="button"
              @click="sendQuickQuestion(item.query)"
              class="px-4 py-2 rounded-full bg-cinema-950/90 hover:bg-gray-800 border border-gray-700/80 hover:border-cinema-gold/50 text-gray-200 hover:text-white text-xs font-medium transition-all active:scale-95 flex items-center gap-2 shadow-sm"
            >
              <span>{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </button>
          </div>
        </div>

        <div v-else class="space-y-3">
          <div 
            v-for="(msg, index) in messages" 
            :key="index"
            class="flex"
            :class="msg.sender === 'user' ? 'justify-end' : 'justify-start'"
          >
            <div 
              v-if="msg.sender === 'user'"
              class="max-w-[85%] rounded-2xl p-3 leading-relaxed bg-cinema-crimson text-white rounded-br-none shadow-md whitespace-pre-line"
            >
              {{ msg.text }}
            </div>

            <div 
              v-else
              @click="handleMessageClick"
              class="ai-message-content max-w-[88%] rounded-2xl p-3 leading-relaxed bg-gray-800/90 text-gray-200 rounded-bl-none border border-gray-700/60 whitespace-pre-line"
              v-html="formatAiMessage(msg.text)"
            ></div>
          </div>

          <div v-if="loading" class="flex items-center gap-2.5 px-1 py-1.5">
            <div class="flex items-center gap-1.5">
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
            </div>
            <span class="text-sm text-slate-400">Đang suy nghĩ...</span>
          </div>
        </div>
      </div>

      <!-- Input Form -->
      <form @submit.prevent="sendMessage" class="p-3 bg-cinema-950 border-t border-gray-800 flex items-center gap-2">
        <input 
          v-model="inputMessage" 
          type="text" 
          placeholder="Hỏi về phim, giá vé, suất chiếu..." 
          class="flex-grow px-4 py-2.5 rounded-full bg-cinema-900 border border-gray-700 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cinema-gold"
          :disabled="loading"
        />
        <button 
          type="submit" 
          :disabled="!inputMessage.trim() || loading"
          class="w-10 h-10 rounded-full bg-gradient-to-tr from-cinema-crimson to-cinema-gold text-white flex items-center justify-center shrink-0 hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:scale-100 transition-all shadow-md"
        >
          <Send class="w-4 h-4" />
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'
import { Bot, X, Trash2, Send } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const quickSuggestions = [
  { icon: '🎬', label: 'Phim đang chiếu hôm nay?', query: 'Phim đang chiếu hôm nay?' },
  { icon: '🎟️', label: 'Bảng giá vé & ghế VIP?', query: 'Bảng giá vé và ghế VIP hiện tại như thế nào?' },
  { icon: '🍿', label: 'Gợi ý phim hay cuối tuần', query: 'Gợi ý cho tôi vài phim hay đáng xem cuối tuần này' }
]

const isOpen = ref(false)
const loading = ref(false)
const inputMessage = ref('')
const chatContainer = ref(null)
const messages = ref([])

// Tự động đóng và xóa lịch sử chat khi người dùng đăng xuất
watch(() => authStore.isAuthenticated, (loggedIn) => {
  if (!loggedIn) {
    isOpen.value = false
    messages.value = []
    inputMessage.value = ''
  }
})

const formatAiMessage = (text) => {
  if (!text) return ''
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^\s*\*\s+/gm, '- ')
    .replace(/<a\s+(?![^>]*class=)([^>]*href=["']\/(?:movie|booking)\/[^"']+["'][^>]*)>/gi, '<a class="ai-media-card" $1>')
    .replace(/\s*\n+\s*(<a\b[^>]*>)/gi, '$1')
    .replace(/(<\/a>)\s*\n+\s*/gi, '$1')
    .trim()
}

const stripHtmlForHistory = (htmlText) => {
  if (!htmlText) return ''
  return htmlText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

const handleMessageClick = (event) => {
  const anchor = event.target.closest('a')
  if (!anchor) return

  const href = anchor.getAttribute('href')
  if (href && href.startsWith('/') && !href.startsWith('//')) {
    event.preventDefault()
    isOpen.value = false
    router.push(href)
  }
}

const clearChat = () => {
  messages.value = []
  inputMessage.value = ''
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const sendQuickQuestion = (questionText) => {
  if (!authStore.isAuthenticated || loading.value) return
  inputMessage.value = questionText
  sendMessage()
}

const sendMessage = async () => {
  if (!authStore.isAuthenticated) return

  const query = inputMessage.value.trim()
  if (!query || loading.value) return

  const history = messages.value
    .slice(-6)
    .map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: stripHtmlForHistory(m.text)
    }))

  messages.value.push({ sender: 'user', text: query })
  inputMessage.value = ''
  loading.value = true
  scrollToBottom()

  try {
    const res = await api.post('/chat', { 
      question: query,
      history: history 
    })
    messages.value.push({ sender: 'ai', text: res.data?.answer || 'Xin lỗi, tôi chưa có thông tin về nội dung này.' })
  } catch (error) {
    messages.value.push({ sender: 'ai', text: 'Hệ thống AI hiện đang bận hoặc quá tải. Vui lòng thử lại sau.' })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}
</script>

<style scoped>
.ai-message-content :deep(a.ai-media-card) {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
  padding: 8px;
  border-radius: 12px;
  background-color: rgba(17, 24, 39, 0.95);
  border: 1px solid rgba(75, 85, 99, 0.6);
  text-decoration: none;
  transition: all 0.2s ease;
  white-space: normal;
}

.ai-message-content :deep(a.ai-media-card:hover) {
  border-color: #f59e0b;
  background-color: rgba(31, 41, 55, 1);
  transform: translateY(-1px);
}

.ai-message-content :deep(a.ai-media-card img) {
  width: 46px;
  height: 66px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.ai-message-content :deep(a.ai-media-card .ai-media-info) {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.ai-message-content :deep(a.ai-media-card .ai-media-title) {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.35;
}

.ai-message-content :deep(a.ai-media-card .ai-media-meta),
.ai-message-content :deep(a.ai-media-card .ai-media-rating) {
  font-size: 11px;
  font-weight: 600;
  color: #fbbf24;
  line-height: 1.3;
}

.typing-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background-color: #7380ff;
  display: inline-block;
  animation: typingPulse 1.3s infinite ease-in-out;
}

.typing-dot:nth-child(2) {
  animation-delay: 0.18s;
}

.typing-dot:nth-child(3) {
  animation-delay: 0.36s;
}

@keyframes typingPulse {
  0%, 60%, 100% {
    transform: translateY(0) scale(0.92);
    opacity: 0.55;
  }
  30% {
    transform: translateY(-3px) scale(1);
    opacity: 1;
  }
}

.ai-message-content :deep(a.ai-view-more) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.35);
  color: #fbbf24;
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: none !important;
  white-space: normal;
  transition: all 0.2s ease;
}

.ai-message-content :deep(a.ai-view-more:hover) {
  background: rgba(245, 158, 11, 0.22);
  border-color: #f59e0b;
  color: #fde68a;
  transform: translateY(-1px);
}

.ai-message-content :deep(a:not(.ai-media-card)) {
  color: #fbbf24;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.ai-message-content :deep(a.ai-view-more:hover),
.ai-message-content :deep(a:not(.ai-media-card):hover) {
  color: #fde68a;
}
</style>