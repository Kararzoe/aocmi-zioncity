<template>
  <div v-if="videos.length" :class="['grid gap-5 sm:grid-cols-2', cols === 3 ? 'lg:grid-cols-3' : '']">
    <article
      v-for="(v, i) in videos"
      :key="v.id"
      :class="['yt-card group', { 'sm:col-span-2 lg:row-span-2': featured && i === 0, 'yt-card-dark': dark }]"
      :style="{ animationDelay: `${i * 90}ms` }"
    >
      <div class="relative aspect-video overflow-hidden bg-black">
        <iframe
          v-if="playing === v.id"
          :src="`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`"
          :title="v.title"
          class="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        />
        <button v-else type="button" class="absolute inset-0 w-full h-full" :aria-label="`Play ${v.title}`" @click="playing = v.id">
          <img
            :src="featured && i === 0 ? `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg` : v.thumbnail"
            alt=""
            loading="lazy"
            class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            @error="(e) => { if (e.target.src !== v.thumbnail) e.target.src = v.thumbnail }"
          />
          <span class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span :class="['yt-play', featured && i === 0 ? 'w-20 h-20 text-2xl' : 'w-14 h-14 text-lg']">
            <i class="fas fa-play ml-1" />
          </span>
          <span v-if="featured && i === 0"
            class="absolute left-4 top-4 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
            Latest service
          </span>
          <span v-else-if="v.series && seriesLabels[v.series]"
            class="absolute left-3 top-3 bg-[#0a1128]/70 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
            {{ seriesLabels[v.series] }}
          </span>
        </button>
      </div>
      <div class="p-4 md:p-5">
        <h3 :class="['font-bold leading-snug line-clamp-2', featured && i === 0 ? 'text-lg md:text-xl' : 'text-sm', dark ? 'text-white' : 'text-gray-900']">
          {{ cleanTitle(v.title) }}
        </h3>
        <p :class="['mt-1.5 text-xs flex flex-wrap items-center gap-x-2', dark ? 'text-white/60' : 'text-gray-500']">
          <i class="fab fa-youtube text-red-500" />
          <span>{{ v.channel }}</span>
          <span>&bull;</span>
          <span>{{ timeAgo(v.publishedAt) }}</span>
          <template v-if="v.views > 0"><span>&bull;</span><span>{{ v.views.toLocaleString() }} views</span></template>
        </p>
      </div>
    </article>
  </div>
</template>

<script setup>
// Latest YouTube videos. Click a card to play it inline (the iframe only loads on click).
defineProps({
  videos: { type: Array, default: () => [] },
  dark: { type: Boolean, default: false },
  featured: { type: Boolean, default: true },
  /** columns on large screens: 3 (default) or 2 */
  cols: { type: Number, default: 3 },
  /** optional { seriesKey: 'Label' } to show a series badge on each card */
  seriesLabels: { type: Object, default: () => ({}) },
})
const playing = ref(null)

function timeAgo(iso) {
  if (!iso) return ''
  const days = Math.floor((Date.now() - new Date(iso)) / 86400000)
  if (days < 1) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} week${days < 14 ? '' : 's'} ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
// Strip the "|| GMP26 || WITH Dr. PRINCE BUMA || 29TH NOV. 2026." boilerplate for display.
function cleanTitle(t) {
  const first = t.split('||')[0].trim()
  return first.length > 6 ? first : t
}
</script>
