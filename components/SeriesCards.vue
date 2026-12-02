<template>
  <div class="series-cards no-scrollbar">
    <NuxtLink
      v-for="(s, i) in series"
      :key="s.key"
      :to="`/media?series=${s.key}`"
      class="series-card group"
      :style="{ animationDelay: `${i * 70}ms` }"
    >
      <img v-if="s.cover" :src="s.cover" alt="" loading="lazy" referrerpolicy="no-referrer" class="series-card-img" />
      <span class="series-card-shade" />
      <span class="series-card-icon"><i :class="`fas ${s.icon}`" /></span>
      <span class="series-card-body">
        <span class="series-card-title">{{ s.label }}</span>
        <span class="series-card-meta">
          {{ s.count }} video{{ s.count === 1 ? '' : 's' }}<template v-if="s.telegramCount"> &bull; {{ s.telegramCount }} on Telegram</template><template v-if="s.instagramCount"> &bull; {{ s.instagramCount }} on Instagram</template>
        </span>
        <span class="series-card-cta">Explore <i class="fas fa-arrow-right text-[10px]" /></span>
      </span>
    </NuxtLink>
  </div>
</template>

<script setup>
// "Explore our series" cards: cover = latest video's thumbnail. Links to the Media Library.
defineProps({ series: { type: Array, default: () => [] } })
</script>
