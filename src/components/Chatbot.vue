<template>
  <div class="fixed bottom-6 right-6 z-50">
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
      <div class="p-4 bg-cinema-950/80 border-b border-gray-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold flex items-center justify-center text-white shadow-md">
            <Bot class="w-5 h-5" />
          </div>
          <div>
            <h4 class="text-sm font-black text-white">AI Assistant CINEVIE</h4>
            <div class="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Groq LLM Active
            </div>
          </div>
        </div>

        <!-- Nút thùng rác xóa đoạn chat kế nút X -->
        <div class="flex items-center gap-1">
          <button
            @click="clearChat"
            class="text-gray-400 hover:text-red-400 hover:bg-gray-800/80 p-1.5 rounded-lg transition-colors"
            title="Xóa đoạn chat hiện tại"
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

      <!-- Messages Stream -->
      <div class="flex-grow p-4 overflow-y-auto space-y-3 text-xs" ref="chatContainer">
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

        <div v-if="loading" class="flex justify-start">
          <div class="bg-gray-800/90 text-gray-400 rounded-2xl rounded-bl-none p-3 border border-gray-700/60 flex items-center gap-2">
            <Loader2 class="w-3.5 h-3.5 animate-spin" />
            <span>AI đang tìm dữ liệu...</span>
          </div>
        </div>
      </div>

      <!-- Input Form -->
      <form @submit.prevent="sendMessage" class="p-3 bg-cinema-950 border-t border-gray-800 flex gap-2">
        <input 
          v-model="inputMessage" 
          type="text" 
          placeholder="Hỏi về phim, giá vé, suất chiếu..." 
          class="flex-grow px-4 py-2.5 rounded-xl bg-cinema-900 border border-gray-700 text-white placeholder-gray-500 text-xs focus:outline-none focus:border-cinema-gold"
          :disabled="loading"
        />
        <button 
          type="submit" 
          :disabled="!inputMessage.trim() || loading"
          class="w-10 h-10 rounded-xl bg-gradient-to-tr from-cinema-crimson to-cinema-gold text-white flex items-center justify-center shrink-0 hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:scale-100 transition-all shadow-md"
        >
          <Send class="w-4 h-4" />
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { Bot, X, Trash2, Send, Loader2 } from 'lucide-vue-next'

const router = useRouter()

const DEFAULT_GREETING = {
  sender: 'ai',
  text: 'Xin chào! Tôi là Trợ lý AI của rạp CINEVIE. Bạn có câu hỏi nào về lịch chiếu, thời lượng hay giá vé không?'
}

const isOpen = ref(false)
const loading = ref(false)
const inputMessage = ref('')
const chatContainer = ref(null)
const messages = ref([{ ...DEFAULT_GREETING }])

const formatAiMessage = (text) => {
  if (!text) return ''
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^\s*\*\s+/gm, '- ')
    .replace(/<a\s+(?![^>]*class=)([^>]*href=["']\/(?:movie|booking)\/[^"']+["'][^>]*)>/gi, '<a class="ai-media-card" $1>')
    // Xóa khoảng trắng / xuống dòng thừa ngay trước và sau thẻ <a> để tránh khoảng trống lớn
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
  if (href && (href.startsWith('/movie/') || href.startsWith('/booking/'))) {
    event.preventDefault()
    isOpen.value = false
    router.push(href)
  }
}

const clearChat = () => {
  messages.value = [{ ...DEFAULT_GREETING }]
  inputMessage.value = ''
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const sendMessage = async () => {
  const query = inputMessage.value.trim()
  if (!query) return

  const history = messages.value
    .slice(1)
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
</style>