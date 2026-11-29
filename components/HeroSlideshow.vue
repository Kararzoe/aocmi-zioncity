<template>
  <div v-if="list.length" class="hero-slides" aria-hidden="true">
    <div
      v-for="(s, i) in list"
      :key="s.src"
      :class="['hero-slide', { active: i === index, leaving: i === prev }]"
      :style="{ backgroundImage: `url('${s.src}')`, '--kb-x': kenBurns[i % kenBurns.length][0], '--kb-y': kenBurns[i % kenBurns.length][1] }"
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
    .slice(0, 7)
})
// different drift direction per slide
const kenBurns = [['-2%', '-1%'], ['2%', '-2%'], ['-1%', '2%'], ['2%', '1%']]
const index = ref(0)
const prev = ref(-1)
const current = computed(() => list.value[index.value] || {})

let timer
const go = (i) => {
  if (i === index.value) return
  prev.value = index.value
  index.value = i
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
  // warm the cache so cross-fades never flash an empty frame
  list.value.forEach(({ src }) => { const img = new Image(); img.src = src })
  restart()
})
onBeforeUnmount(() => clearInterval(timer))
watch(list, () => { if (index.value >= list.value.length) index.value = 0 })
</script>
