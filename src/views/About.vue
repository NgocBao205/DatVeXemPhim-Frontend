<template>
  <div class="max-w-5xl mx-auto space-y-12 py-4">
    <!-- Header Hero -->
    <section class="text-center space-y-4">
      <span class="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-cinema-gold/10 text-cinema-gold border border-cinema-gold/30">
        Về CINEVIE Cinema
      </span>
      <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight">
        Điểm Hẹn Điện Ảnh <span class="bg-gradient-to-r from-cinema-crimson to-cinema-gold bg-clip-text text-transparent">Đẳng Cấp & Hiện Đại</span>
      </h1>
      <p class="max-w-2xl mx-auto text-xs sm:text-sm text-gray-300 leading-relaxed">
        CINEVIE là hệ thống cụm rạp chiếu phim kỹ thuật số tiêu chuẩn quốc tế, mang đến không gian giải trí đỉnh cao cùng công nghệ đặt vé trực tuyến thời gian thực mượt mà.
      </p>
    </section>

    <!-- Mission & Vision Cards -->
    <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-8 rounded-3xl bg-cinema-900 border border-gray-800 space-y-4 shadow-xl">
        <div class="w-12 h-12 rounded-2xl bg-cinema-crimson/10 text-cinema-crimson flex items-center justify-center font-bold">
          <Target class="w-6 h-6" />
        </div>
        <h3 class="text-xl font-black text-white">Sứ Mệnh Của Chúng Tôi</h3>
        <p class="text-xs sm:text-sm text-gray-300 leading-relaxed">
          Đem đến cho người yêu điện ảnh những trải nghiệm nghe - nhìn hoàn mỹ nhất. Chúng tôi xóa bỏ hoàn toàn rào cản chen lấn xếp hàng mua vé truyền thống bằng giải pháp đặt chỗ trực tuyến tức thì không sợ trùng ghế.
        </p>
      </div>

      <div class="p-8 rounded-3xl bg-cinema-900 border border-gray-800 space-y-4 shadow-xl">
        <div class="w-12 h-12 rounded-2xl bg-cinema-gold/10 text-cinema-gold flex items-center justify-center font-bold">
          <Eye class="w-6 h-6" />
        </div>
        <h3 class="text-xl font-black text-white">Tầm Nhìn Công Nghệ</h3>
        <p class="text-xs sm:text-sm text-gray-300 leading-relaxed">
          Tiên phong ứng dụng trí tuệ nhân tạo (AI Assistant) chăm sóc khách hàng 24/7 và hệ thống khóa ghế phân tán Upstash Redis, định chuẩn mô hình cụm rạp thông minh số 1 tại khu vực.
        </p>
      </div>
    </section>

    <!-- Google Maps Nhúng Thực Tế Vị Trí Của Rạp Chiếu Phim -->
    <section class="space-y-4">
      <div class="border-b border-gray-800 pb-3 flex items-center justify-between">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest text-cinema-crimson">Bản Đồ Chỉ Đường</span>
          <h2 class="text-xl font-black text-white flex items-center gap-2 mt-0.5">
            <MapPin class="w-5 h-5 text-cinema-gold" />
            Vị Trí Cụm Rạp CINEVIE
          </h2>
        </div>
        <span class="text-xs text-gray-400 hidden sm:inline">Khu II, Đại Học Cần Thơ, Đường 3/2, Ninh Kiều, TP. Cần Thơ</span>
      </div>

      <!-- Iframe Google Maps Nhúng Cực Đẹp -->
      <div class="relative w-full h-80 rounded-3xl overflow-hidden border border-gray-800 shadow-2xl">
        <iframe 
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3928.841518442885!2d105.7684266!3d10.0299337!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31a0895a51d6071f%3A0x9a6a6839359194d2!2zxJDhuqFpIGjhu41jIEPhuqduIFRoxqE!5e0!3m2!1svi!2s!4v1700000000000!5m2!1svi!2s" 
          width="100%" 
          height="100%" 
          style="border:0; filter: invert(90%) hue-rotate(180deg);" 
          allowfullscreen="" 
          loading="lazy" 
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
        <div class="absolute bottom-4 left-4 p-3 rounded-xl bg-cinema-950/90 backdrop-blur-md border border-gray-800 text-xs text-gray-300">
          <b class="text-white">📍 Rạp CINEVIE Cinema</b> • Tầng 3 Tòa Nhà Công Nghệ Thông Tin
        </div>
      </div>
    </section>

    <!-- FAQ: Câu Hỏi Thường Gặp Của Khách Hàng -->
    <section class="space-y-4">
      <div class="border-b border-gray-800 pb-3">
        <span class="text-xs font-bold uppercase tracking-widest text-cinema-gold">Hỏi & Đáp</span>
        <h2 class="text-xl font-black text-white mt-0.5">Câu Hỏi Thường Gặp (FAQ)</h2>
      </div>

      <div class="space-y-3 text-xs">
        <div 
          v-for="(faq, idx) in faqs" 
          :key="idx"
          class="rounded-2xl bg-cinema-900 border border-gray-800 overflow-hidden transition-all"
        >
          <button 
            @click="faq.open = !faq.open"
            class="w-full p-4 text-left font-bold text-sm text-white flex items-center justify-between hover:text-cinema-gold transition-colors"
          >
            <span>{{ faq.q }}</span>
            <ChevronDown class="w-4 h-4 transition-transform duration-200" :class="{'rotate-180 text-cinema-gold': faq.open}" />
          </button>
          <div v-if="faq.open" class="px-4 pb-4 text-gray-400 leading-relaxed border-t border-gray-800/60 pt-3">
            {{ faq.a }}
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { Target, Eye, MapPin, ChevronDown } from 'lucide-vue-next'

const faqs = reactive([
  {
    q: 'Làm sao để nhận vé xem phim sau khi đặt online?',
    a: 'Sau khi thanh toán thành công, bạn sẽ nhận được Mã Đặt Vé (QR Code) trong mục "Vé Của Tôi". Khi đến rạp, bạn chỉ cần đưa mã này cho nhân viên tại quầy soát vé hoặc quét tại máy in vé tự động để vào xem phim.',
    open: true
  },
  {
    q: 'Trường hợp tôi chọn ghế thì người khác có mua trùng được không?',
    a: 'Hoàn toàn không. CINEVIE áp dụng công nghệ khóa nguyên tử Redis Lock. Khi bạn bấm chọn ghế, ghế sẽ được khóa tạm thời trong 5 phút trên toàn hệ thống thời gian thực, bảo đảm không ai có thể can thiệp hay chọn trùng.',
    open: false
  },
  {
    q: 'Quy định về độ tuổi và mang đồ ăn vào rạp như thế nào?',
    a: 'Các phim có phân loại độ tuổi (P: mọi lứa tuổi, T13: từ 13 tuổi, T16: từ 16 tuổi, T18: từ 18 tuổi). Khán giả vui lòng mang theo giấy tờ tùy thân hợp lệ khi xem các phim có giới hạn độ tuổi. Rạp không cho phép mang thức ăn có mùi nồng từ bên ngoài vào phòng chiếu.',
    open: false
  },
  {
    q: 'Tôi có thể đổi hoặc hủy vé đã mua không?',
    a: 'Theo quy định rạp, vé đã thanh toán thành công không hỗ trợ hủy hoàn tiền mặt. Tuy nhiên, nếu bạn gặp sự cố đột xuất trước giờ chiếu ít nhất 60 phút, vui lòng liên hệ tổng đài 1900 6868 để nhân viên hỗ trợ chuyển sang suất chiếu khác.',
    open: false
  }
])
</script>
