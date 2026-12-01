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
        <button @click="isOpen = false" class="text-gray-400 hover:text-white p-1 rounded-lg">
          <X class="w-4 h-4" />
        </button>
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
            class="max-w-[85%] rounded-2xl p-3 leading-relaxed space-y-2"
            :class="msg.sender === 'user' ? 'bg-cinema-crimson text-white rounded-br-none shadow-md' : 'bg-gray-800/90 text-gray-200 rounded-bl-none border border-gray-700/60'"
          >
            <div class="whitespace-pre-line">{{ stripLinks(msg.text) }}</div>
            <!-- Nút điều hướng nhanh tới Phim / Suất chiếu -->
            <div v-if="msg.sender === 'ai' && extractLinks(msg.text).length > 0" class="flex flex-wrap gap-1.5 pt-1">
              <button
                v-for="(lnk, lIdx) in extractLinks(msg.text)"
                :key="lIdx"
                @click="navigateTo(lnk.url)"
                class="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-cinema-crimson to-cinema-gold text-white font-bold text-[11px] hover:brightness-110 active:scale-95 transition-all shadow-sm flex items-center gap-1"
              >
                <span>{{ lnk.label }}</span>
                <span>→</span>
              </button>
            </div>
          </div>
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
import { Bot, X, Send, Loader2 } from 'lucide-vue-next'

const router = useRouter()

const LINK_REGEX = /\[([^\]]+)\]\s*\((\/(?:movie|booking)\/[^\s)]+)\)/g

const extractLinks = (text) => {
  if (!text) return []
  const links = []
  let match
  const regex = new RegExp(LINK_REGEX.source, 'g')
  while ((match = regex.exec(text)) !== null) {
    links.push({ label: match[1], url: match[2] })
  }
  return links
}

const stripLinks = (text) => {
  if (!text) return ''
  return text
    .replace(LINK_REGEX, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^\s*\*\s+/gm, '- ')
    .trim()
}

const navigateTo = (url) => {
  isOpen.value = false
  router.push(url)
}

const isOpen = ref(false)
const loading = ref(false)
const inputMessage = ref('')
const chatContainer = ref(null)

const messages = ref([
  {
    sender: 'ai',
    text: 'Xin chào! Tôi là Trợ lý AI của rạp CINEVIE. Bạn có câu hỏi nào về lịch chiếu, thời lượng hay giá vé không?'
  }
])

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

  // Lấy tối đa 6 tin nhắn lịch sử trước đó (bỏ qua câu chào mặc định đầu tiên)
  const history = messages.value
    .slice(1)
    .slice(-6)
    .map((m) => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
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