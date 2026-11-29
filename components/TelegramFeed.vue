<template>
  <div v-if="posts.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <a
      v-for="(p, i) in posts"
      :key="p.id"
      :href="p.url"
      target="_blank"
      rel="noopener noreferrer"
      :class="['tg-card group', { 'tg-card-dark': dark }]"
      :style="{ animationDelay: `${i * 80}ms` }"
    >
      <div class="relative w-24 h-24 shrink-0 overflow-hidden rounded-2xl bg-sky-100">
        <img v-if="p.image" :src="p.image" alt="" loading="lazy" referrerpolicy="no-referrer"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        <span v-else class="absolute inset-0 flex items-center justify-center text-sky-500 text-3xl">
          <i class="fab fa-telegram" />
        </span>
        <span v-if="p.hasVideo" class="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
          <i class="fas fa-play" />
        </span>
      </div>
      <div class="min-w-0 flex-1">
        <p :class="['text-[11px] font-semibold uppercase tracking-wider', dark ? 'text-sky-300' : 'text-sky-600']">{{ fmt(p.date) }}</p>
        <h3 :class="['mt-0.5 font-bold text-sm leading-snug line-clamp-2', dark ? 'text-white' : 'text-gray-900']">{{ p.title }}</h3>
        <span class="tg-download">
          <i class="fas fa-download text-[10px]" /> Download on Telegram
          <i class="fas fa-arrow-right text-[10px] transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </a>
  </div>
</template>

<script setup>
// Latest posts from the Telegram channel, each linking straight to the post for download.
defineProps({
  posts: { type: Array, default: () => [] },
  dark: { type: Boolean, default: false },
})
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '')
</script>
