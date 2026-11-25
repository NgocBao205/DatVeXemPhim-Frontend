<template>
  <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
    <!-- Grid of multi-directional marquee poster tracks with 3D tilt -->
    <div class="absolute -inset-10 flex flex-col justify-center gap-4 sm:gap-6 opacity-75 transform -rotate-3 scale-110">
      
      <!-- Hàng 1: Trôi sang TRÁI -->
      <div class="flex overflow-hidden relative">
        <div class="marquee-track flex gap-4 shrink-0 animate-marquee-left">
          <div 
            v-for="(poster, idx) in row1" 
            :key="'r1-a-' + idx"
            class="w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0 transform hover:scale-105 transition-all"
          >
            <img :src="poster" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
        <div class="marquee-track flex gap-4 shrink-0 animate-marquee-left" aria-hidden="true">
          <div 
            v-for="(poster, idx) in row1" 
            :key="'r1-b-' + idx"
            class="w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0"
          >
            <img :src="poster" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </div>

      <!-- Hàng 2: Trôi sang PHẢI -->
      <div class="flex overflow-hidden relative">
        <div class="marquee-track flex gap-4 shrink-0 animate-marquee-right">
          <div 
            v-for="(poster, idx) in row2" 
            :key="'r2-a-' + idx"
            class="w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0 transform hover:scale-105 transition-all"
          >
            <img :src="poster" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
        <div class="marquee-track flex gap-4 shrink-0 animate-marquee-right" aria-hidden="true">
          <div 
            v-for="(poster, idx) in row2" 
            :key="'r2-b-' + idx"
            class="w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0"
          >
            <img :src="poster" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </div>

      <!-- Hàng 3: Trôi sang TRÁI -->
      <div class="flex overflow-hidden relative">
        <div class="marquee-track flex gap-4 shrink-0 animate-marquee-left-slow">
          <div 
            v-for="(poster, idx) in row3" 
            :key="'r3-a-' + idx"
            class="w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0 transform hover:scale-105 transition-all"
          >
            <img :src="poster" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
        <div class="marquee-track flex gap-4 shrink-0 animate-marquee-left-slow" aria-hidden="true">
          <div 
            v-for="(poster, idx) in row3" 
            :key="'r3-b-' + idx"
            class="w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 shrink-0"
          >
            <img :src="poster" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </div>

    </div>

    <!-- Cinema Vignette Overlay: Làm rõ hình ảnh hơn (độ tối giảm nhẹ xuống 60-70% để poster hiện rõ sắc nét) -->
    <div class="absolute inset-0 bg-cinema-950/65 backdrop-blur-[2px]"></div>
    <div class="absolute inset-0 bg-radial-gradient from-transparent via-cinema-950/60 to-cinema-950"></div>
    <div class="absolute inset-0 bg-gradient-to-t from-cinema-950 via-transparent to-cinema-950/80"></div>
  </div>
</template>

<script setup>
const posters = [
  'https://image.tmdb.org/t/p/w500/lfY2CfmxyN9OvxmFuap6aejViJn.jpg', // Deadpool & Wolverine
  'https://image.tmdb.org/t/p/w500/2nF8xD200rcDawuCg5ObxxqA2fC.jpg', // Mai
  'https://image.tmdb.org/t/p/w500/if4TI9LbqNIrzkoOgWjX5PZYDYe.jpg', // Interstellar
  'https://image.tmdb.org/t/p/w500/8go3YE9sBMQaCXEx23j6BAfeuxd.jpg', // Avengers Endgame
  'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg', // Jurassic World
  'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg', // Inception
  'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', // Fight Club
  'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', // Interstellar alternate
  'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', // The Dark Knight
  'https://image.tmdb.org/t/p/w500/6KErczPBROQty7QoIsaa6wJYXZi.jpg', // Spider-Man No Way Home
  'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg', // Deadpool 2
  'https://image.tmdb.org/t/p/w500/1E5baAaEse26fej7uHcjOgEE2t2.jpg'  // Fast & Furious
]

// Chia danh sách phim thành 3 hàng đa dạng
const row1 = [...posters.slice(0, 4), ...posters.slice(4, 8)]
const row2 = [...posters.slice(4, 12), ...posters.slice(0, 4)]
const row3 = [...posters.slice(2, 10), ...posters.slice(8, 12)]
</script>

<style scoped>
@keyframes marqueeLeft {
  0% { transform: translateX(0); }
  100% { transform: translateX(-100%); }
}

@keyframes marqueeRight {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(0); }
}

.animate-marquee-left {
  animation: marqueeLeft 38s linear infinite;
}

.animate-marquee-right {
  animation: marqueeRight 42s linear infinite;
}

.animate-marquee-left-slow {
  animation: marqueeLeft 48s linear infinite;
}

.marquee-track:hover {
  animation-play-state: paused;
}

.bg-radial-gradient {
  background: radial-gradient(circle at center, transparent 0%, rgba(3, 7, 18, 0.6) 70%, rgba(3, 7, 18, 0.95) 100%);
}
</style>
