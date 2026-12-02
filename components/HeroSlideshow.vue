<template>
  <div v-if="list.length" class="hero-slides" aria-hidden="true">
    <div
      v-for="(s, i) in list"
      :key="s.src"
      :class="['hero-slide', { active: i === index, leaving: i === prev }]"
      :style="{ backgroundImage: loaded.has(i) ? `url('${s.src}')` : 'none', '--kb-x': kenBurns[i % kenBurns.length][0], '--kb-y': kenBurns[i % kenBurns.length][1] }"
    />
    <!-- brand colour grade so every photo blends with the navy/purple palette -->
    <div class="hero-tint" />
  </div>

  <!-- caption + dots sit above the hero overlay -->
  <div v-if="list.length > 1" class="hero-slide-ui" style="z-index:3">
    <Transition name="cap" mode="out-in">
      <a
        v-if="current.caption"
        :key="index"
        :href="current.url || undefined"
        target="_blank"
        rel="noopener noreferrer"
        class="hero-caption"
      >
        <i :class="current.source === 'telegram' ? 'fab fa-telegram' : current.source === 'facebook' ? 'fab fa-facebook' : 'fas fa-camera'" />
        <span class="truncate">{{ current.caption }}</span>
      </a>
      <span v-else :key="`n${index}`" />
    </Transition>
    <div class="hero-dots">
      <button
        v-for="(s, i) in list"
        :key="s.src"
        type="button"
        :aria-label="`Show photo ${i + 1}`"
        :class="['hero-dot', { active: i === index }]"
        :style="{ '--dur': `${seconds}s` }"
        @click="go(i)"
      />
    </div>
  </div>
</template>

<script setup>
// Cross-fading Ken Burns slideshow. `images` items: string or { src, caption, url, source }.
const props = defineProps({
  images: { type: Array, default: () => [] },
  seconds: { type: Number, default: 7 },
})
const list = computed(() => {
  const seen = new Set()
  return props.images
    .map((x) => (typeof x === 'string' ? { src: x } : x))
    .filter((x) => x?.src && !seen.has(x.src) && seen.add(x.src))
    .slice(0, 12)
})
// different drift direction per slide
const kenBurns = [['-2%', '-1%'], ['2%', '-2%'], ['-1%', '2%'], ['2%', '1%']]
const index = ref(0)
const prev = ref(-1)
const current = computed(() => list.value[index.value] || {})

let timer
// Only slides in `loaded` get their background image, so photos download one at a time,
// just before they're shown (not all 12 at once: kinder to phones). Slides 0 and 1 load first.
const loaded = reactive(new Set([0, 1]))
const preload = (i) => {
  const n = list.value.length
  if (!n) return
  const k = i % n
  if (!loaded.has(k)) { const img = new Image(); img.src = list.value[k].src; loaded.add(k) }
}
const go = (i) => {
  if (i === index.value) return
  prev.value = index.value
  preload(i) // in case someone clicked a dot further ahead
  index.value = i
  preload(i + 1)
  restart()
}
const next = () => go((index.value + 1) % list.value.length)
function restart() {
  clearInterval(timer)
  if (list.value.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(next, props.seconds * 1000)
  }
}
onMounted(() => {
  // warm the next slide so the first cross-fade never flashes an empty frame
  preload(1)
  restart()
})
onBeforeUnmount(() => clearInterval(timer))
watch(list, () => { if (index.value >= list.value.length) index.value = 0 })
</script>
