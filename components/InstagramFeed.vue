<template>
  <div>
    <div v-if="posts.length" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <a
        v-for="(p, i) in posts.slice(0, shown)"
        :key="p.id"
        :href="p.url"
        target="_blank"
        rel="noopener noreferrer"
        class="ig-tile group"
        :style="{ animationDelay: `${(i % 8) * 60}ms` }"
      >
        <img :src="p.image" :alt="p.title" loading="lazy" referrerpolicy="no-referrer" />
        <span v-if="p.images?.length > 1" class="ig-badge"><i class="fas fa-clone" /></span>
        <span v-else-if="p.isVideo" class="ig-badge"><i class="fas fa-play" /></span>
        <span class="ig-overlay">
          <span class="text-[11px] font-semibold line-clamp-3">{{ p.title }}</span>
          <span class="text-[10px] text-white/70 mt-1"><i class="fab fa-instagram" /> @{{ p.account }}</span>
        </span>
      </a>
    </div>

    <!-- Not connected yet (or no posts): a tasteful "follow" card instead of an empty space -->
    <a v-else-if="account" :href="account.url" target="_blank" rel="noopener noreferrer" class="ig-follow group">
      <span class="ig-follow-icon"><i class="fab fa-instagram" /></span>
      <span class="min-w-0">
        <span class="block font-bold text-gray-900">@{{ account.username }}</span>
        <span class="block text-sm text-gray-500">Follow for photos, highlights and updates</span>
      </span>
      <span class="ml-auto btn-more !py-2 !px-4 shrink-0">Follow <i class="fas fa-arrow-right text-xs" /></span>
    </a>

    <div v-if="posts.length > shown" class="text-center mt-6">
      <button type="button" class="btn-more" @click="shown += 8"><i class="fas fa-plus" /> More from Instagram</button>
    </div>
  </div>
</template>

<script setup>
// Instagram posts as a square-tile grid (links open the post on Instagram).
const props = defineProps({
  posts: { type: Array, default: () => [] },
  /** { username, url } for the follow card when there are no posts */
  account: { type: Object, default: null },
  initial: { type: Number, default: 8 },
})
const shown = ref(props.initial)
</script>
