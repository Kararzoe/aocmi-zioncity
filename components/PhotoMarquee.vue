<template>
  <div v-if="photos.length >= 4" class="space-y-4">
    <div v-for="(row, r) in rows" :key="r" class="marquee">
      <div :class="['marquee-track', { 'marquee-reverse': r === 1 }]">
        <component
          :is="p.url ? 'a' : 'div'"
          v-for="(p, i) in [...row, ...row]"
          :key="i"
          :href="p.url || undefined"
          :target="p.url ? '_blank' : undefined"
          :rel="p.url ? 'noopener noreferrer' : undefined"
          :aria-hidden="i >= row.length ? 'true' : undefined"
          :tabindex="i >= row.length ? -1 : undefined"
          class="marquee-item"
        >
          <img :src="p.src" :alt="p.caption || 'AOCMI Zion City'" loading="lazy" referrerpolicy="no-referrer" />
          <span class="marquee-caption">
            <i :class="icons[p.source] || icons.local" />
            <span class="line-clamp-1">{{ p.caption || 'Zion City' }}</span>
          </span>
        </component>
      </div>
    </div>
  </div>
</template>

<script setup>
// Two rows of live church photos drifting in opposite directions.
// Each row is duplicated so the loop is seamless (track scrolls by exactly -50%).
const props = defineProps({ photos: { type: Array, default: () => [] } })
const icons = { facebook: 'fab fa-facebook', telegram: 'fab fa-telegram', instagram: 'fab fa-instagram', local: 'fas fa-church' }
const rows = computed(() => {
  const half = Math.ceil(props.photos.length / 2)
  return [props.photos.slice(0, half), props.photos.slice(half)]
})
</script>
