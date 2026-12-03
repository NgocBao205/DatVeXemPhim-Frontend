<template>
  <div
    class="space-y-2"
    :class="depth > 0 && depth <= 4 ? 'ml-4 sm:ml-6 pl-3 border-l-2 border-gray-800' : ''"
  >
    <div class="p-3 rounded-xl bg-cinema-950/80 border border-gray-800/90 space-y-2">
      <!-- Header bình luận -->
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold text-white">{{ comment.user_name }}</span>

          <span
            v-if="comment.user_role === 'Admin'"
            class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cinema-crimson/20 text-cinema-crimson border border-cinema-crimson/30"
          >
            Quản trị viên
          </span>

          <span
            v-else-if="comment.has_purchased"
            class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          >
            Đã mua vé
          </span>

          <span class="text-[10px] text-gray-500">
            • {{ formatDateTime(comment.created_at) }}
          </span>
        </div>

        <!-- Nút xóa (Chủ bình luận hoặc Admin) -->
        <button
          v-if="canDelete"
          type="button"
          @click="$emit('delete-comment', comment.id)"
          class="text-gray-500 hover:text-red-400 transition-colors p-1"
          title="Xóa bình luận"
        >
          <Trash2 class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- Nội dung bình luận kèm AI Spoiler Shield -->
      <div class="relative">
        <p
          :class="{
            'blur-sm select-none transition-all duration-300': comment.is_spoiler && !revealed,
            'text-xs text-gray-300 leading-relaxed break-words': true
          }"
        >
          {{ comment.content }}
        </p>

        <div
          v-if="comment.is_spoiler && !revealed"
          @click="revealed = true"
          class="absolute inset-0 flex items-center justify-center bg-black/45 rounded-lg cursor-pointer"
        >
          <span class="px-2.5 py-1 rounded-md bg-red-600/90 text-white text-[10px] font-bold flex items-center gap-1.5 shadow-lg">
            <EyeOff class="w-3 h-3" />
            Cảnh báo Spoiler (Nhấn để xem)
          </span>
        </div>
      </div>

    <!-- Thanh hành động Trả lời -->
    <div v-if="authStore.isAuthenticated" class="pt-0.5">
    <button
        type="button"
        @click="toggleReplyForm"
        class="text-[11px] font-semibold text-gray-400 hover:text-cinema-gold flex items-center gap-1 transition-colors"
    >
        <CornerDownRight class="w-3 h-3" />
        <span>{{ showReplyForm ? 'Hủy trả lời' : 'Trả lời' }}</span>
    </button>
    </div>

    <!-- Form nhập phản hồi lồng nhau -->
    <div v-if="showReplyForm && authStore.isAuthenticated" class="space-y-1.5 pt-1">
    <form @submit.prevent="handleReplySubmit" class="flex items-center gap-2">
        <input
        v-model="replyText"
        @input="replyError = ''"
        type="text"
        required
        placeholder="Viết phản hồi (AI tự động chặn toxic & lọc spoiler)..."
        class="flex-1 px-3 py-1.5 rounded-lg bg-cinema-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cinema-crimson"
        />
        <button
        type="submit"
        :disabled="submittingReply || !replyText.trim()"
        class="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-cinema-crimson hover:bg-cinema-crimsonHover disabled:opacity-50 transition-all flex items-center gap-1 shrink-0"
        >
        <Send class="w-3 h-3" />
        <span>{{ submittingReply ? 'AI duyệt...' : 'Gửi' }}</span>
        </button>
    </form>

    <p v-if="replyError" class="text-[11px] text-red-400 bg-red-500/10 border border-red-500/30 px-2.5 py-1 rounded-lg">
        {{ replyError }}
    </p>
    </div>
    </div>

    <!-- Đệ quy render các phản hồi con -->
    <div v-if="comment.replies && comment.replies.length > 0" class="space-y-2">
      <ReviewCommentItem
        v-for="reply in comment.replies"
        :key="reply.id"
        :comment="reply"
        :review-id="reviewId"
        :depth="depth + 1"
        @reply-submitted="$emit('reply-submitted')"
        @delete-comment="$emit('delete-comment', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import dayjs from 'dayjs'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { CornerDownRight, Send, Trash2, EyeOff } from 'lucide-vue-next'

const props = defineProps({
  comment: {
    type: Object,
    required: true
  },
  reviewId: {
    type: [Number, String],
    required: true
  },
  depth: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['reply-submitted', 'delete-comment'])

const authStore = useAuthStore()
const revealed = ref(false)
const showReplyForm = ref(false)
const replyText = ref('')
const submittingReply = ref(false)
const replyError = ref('')

watch(
  () => [props.comment.id, props.comment.is_spoiler],
  () => {
    revealed.value = false
  }
)

const toggleReplyForm = () => {
  showReplyForm.value = !showReplyForm.value
  replyError.value = ''
}

const formatDateTime = (date) => dayjs(date).format('DD/MM/YYYY HH:mm')

const canDelete = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user) return false
  return (
    authStore.user.id === props.comment.user_id ||
    authStore.user.role === 'Admin'
  )
})

const handleReplySubmit = async () => {
  if (!replyText.value.trim()) return
  submittingReply.value = true
  replyError.value = ''
  try {
    await api.post(`/reviews/${props.reviewId}/comments`, {
      content: replyText.value.trim(),
      parent_id: props.comment.id
    })
    replyText.value = ''
    showReplyForm.value = false
    emit('reply-submitted')
  } catch (err) {
    replyError.value = err.response?.data?.message || 'Không thể gửi phản hồi!'
  } finally {
    submittingReply.value = false
  }
}
</script>