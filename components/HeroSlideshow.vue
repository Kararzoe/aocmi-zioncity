<template>
  <div v-if="slides.length" class="hero-slides" aria-hidden="true">
    <div
      v-for="(src, i) in slides"
      :key="src"
      class="hero-slide"
      :style="{
        backgroundImage: `url('${src}')`,
        animation: `${name} ${total}s linear ${i * seconds}s infinite`,
      }"
    />
  </div>
</template>

<script setup>
// Cross-fading Ken Burns slideshow of real church photos (pure CSS, no JS timers).
const props = defineProps({
  images: { type: Array, default: () => [] },
  seconds: { type: Number, default: 7 },
  fade: { type: Number, default: 1.6 },
})
const slides = computed(() => [...new Set(props.images)].slice(0, 6))
const total = computed(() => slides.value.length * props.seconds)
const name = computed(() => `heroSlide${slides.value.length}`)
const pct = (t) => ((t / total.value) * 100).toFixed(2)

// Each slide fades in, holds for `seconds`, fades out, then waits for its next turn.
useHead({
  style: [
    {
      key: 'hero-slideshow',
      children: computed(
        () =>
          `@keyframes ${name.value}{0%{opacity:0;transform:scale(1.02)}${pct(props.fade)}%{opacity:1}${pct(props.seconds)}%{opacity:1}${pct(props.seconds + props.fade)}%{opacity:0;transform:scale(1.14)}100%{opacity:0;transform:scale(1.14)}}`,
      ),
    },
  ],
})
</script>
