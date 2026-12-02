<template>
  <div class="relative">
    <div ref="scroller" class="series-tabs no-scrollbar" role="tablist">
      <button
        v-if="showAll"
        type="button"
        role="tab"
        :aria-selected="modelValue === 'all'"
        :class="['series-tab', { active: modelValue === 'all', dark }]"
        @click="select('all', $event)"
      >
        <i class="fas fa-layer-group" /> All
        <span class="series-count">{{ total }}</span>
      </button>
      <button
        v-for="s in series"
        :key="s.key"
        type="button"
        role="tab"
        :aria-selected="modelValue === s.key"
        :class="['series-tab', { active: modelValue === s.key, dark }]"
        @click="select(s.key, $event)"
      >
        <i :class="`fas ${s.icon}`" /> {{ s.short || s.label }}
        <span class="series-count">{{ s.count + (countTelegram ? s.telegramCount + (s.instagramCount || 0) : 0) }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
// Horizontal, scrollable series filter (pills). v-model is the series key or 'all'.
const props = defineProps({
  series: { type: Array, default: () => [] },
  modelValue: { type: String, default: 'all' },
  showAll: { type: Boolean, default: true },
  dark: { type: Boolean, default: false },
  countTelegram: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])
const scroller = ref(null)
const total = computed(() => props.series.reduce((n, s) => n + s.count + (props.countTelegram ? s.telegramCount + (s.instagramCount || 0) : 0), 0))

function select(key, e) {
  emit('update:modelValue', key)
  // keep the chosen pill in view on phones
  e?.currentTarget?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' })
}
</script>
