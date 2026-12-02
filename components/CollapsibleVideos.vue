<template>
  <div v-if="videos.length">
    <!-- Always visible: the first `initial` videos, side by side -->
    <YouTubeGrid :videos="videos.slice(0, initial)" :featured="false" :cols="2" :dark="dark" :series-labels="seriesLabels" />

    <!-- The rest slides open like a dropdown -->
    <div v-if="rest.length" :class="['collapse-panel', { open }]" :aria-hidden="!open">
      <div class="collapse-inner">
        <div class="pt-5">
          <YouTubeGrid v-if="open || wasOpened" :videos="rest" :featured="false" :dark="dark" :series-labels="seriesLabels" />
        </div>
      </div>
    </div>

    <div v-if="rest.length || moreLink" class="text-center mt-8 flex flex-wrap items-center justify-center gap-3">
      <button v-if="rest.length" type="button" :class="['btn-more', { dark }]" :aria-expanded="open" @click="toggle">
        <i :class="['fas fa-chevron-down transition-transform duration-300', { 'rotate-180': open }]" />
        {{ open ? 'Show less' : `Show ${rest.length} more video${rest.length === 1 ? '' : 's'}` }}
      </button>
      <NuxtLink v-if="moreLink" :to="moreLink" :class="['btn-more', { dark }]">
        <i class="fas fa-photo-film" /> {{ moreLabel }} <i class="fas fa-arrow-right text-xs" />
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
// Shows `initial` videos, with the rest tucked into an expandable panel so pages don't feel crowded.
const props = defineProps({
  videos: { type: Array, default: () => [] },
  initial: { type: Number, default: 2 },
  max: { type: Number, default: 8 },
  dark: { type: Boolean, default: false },
  seriesLabels: { type: Object, default: () => ({}) },
  moreLink: { type: String, default: '' },
  moreLabel: { type: String, default: 'See all in the Media Library' },
})
const open = ref(false)
const wasOpened = ref(false) // render the hidden videos only once someone asks for them
const rest = computed(() => props.videos.slice(props.initial, props.max))
const root = getCurrentInstance()

function toggle() {
  open.value = !open.value
  wasOpened.value = true
  // when collapsing, bring the section back into view so the page doesn't jump away
  if (!open.value) root?.proxy?.$el?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
}
</script>
