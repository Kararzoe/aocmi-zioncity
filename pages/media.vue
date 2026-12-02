<template>
  <div>
    <!-- Header -->
    <div class="pt-32 pb-28 text-white relative aurora bg-[#0a1128] overflow-hidden">
      <img v-if="active?.cover" :key="active.cover" :src="active.cover" alt="" aria-hidden="true"
        class="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm scale-110 media-cover" />
      <div class="absolute inset-0 bg-gradient-to-b from-[#0a1128]/60 via-[#0a1128]/70 to-[#0a1128]" />
      <div class="max-w-6xl mx-auto px-4 relative">
        <span class="animate-fade-in-up inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-xs uppercase tracking-widest font-bold text-purple-200">
          <i :class="`fas ${active ? active.icon : 'fa-photo-film'}`" /> {{ active ? 'Series' : 'Media Library' }}
        </span>
        <Transition name="swap" mode="out-in">
          <div :key="selected">
            <h1 class="text-4xl md:text-6xl font-extrabold mt-4 tracking-tight">{{ active ? active.label : 'Watch & Listen' }}</h1>
            <p class="text-white/70 mt-4 max-w-2xl text-sm md:text-base">
              {{ active ? active.desc : 'Every service, series and teaching from AOCMI Zion City in one place, updated automatically from YouTube and Telegram.' }}
            </p>
            <p v-if="active" class="mt-3 text-xs text-white/50">
              {{ active.count }} video{{ active.count === 1 ? '' : 's' }}<template v-if="active.telegramCount"> &bull; {{ active.telegramCount }} Telegram post{{ active.telegramCount === 1 ? '' : 's' }}</template><template v-if="active.instagramCount"> &bull; {{ active.instagramCount }} Instagram post{{ active.instagramCount === 1 ? '' : 's' }}</template>
              <a v-if="active.instagram" :href="active.instagram.url" target="_blank" rel="noopener noreferrer" class="ml-2 text-pink-300 hover:text-white">
                <i class="fab fa-instagram" /> @{{ active.instagram.username }}
              </a>
            </p>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Sticky series filter -->
    <div class="sticky top-[64px] z-30 -mt-8">
      <div class="max-w-6xl mx-auto px-4">
        <div class="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white p-2">
          <SeriesTabs v-model="selected" :series="series" count-telegram />
        </div>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-4 py-12">
      <div v-if="pending && !videos.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="aspect-video rounded-3xl bg-gray-200 animate-pulse" />
      </div>

      <!-- Videos -->
      <section v-if="filtered.length">
        <div class="flex items-end justify-between mb-6">
          <h2 class="text-xl md:text-2xl font-extrabold text-gray-900">
            <i class="fab fa-youtube text-red-600 mr-2" />{{ active ? 'Videos' : 'Latest videos' }}
          </h2>
          <span class="text-xs text-gray-400">Showing {{ Math.min(shown, filtered.length) }} of {{ filtered.length }}</span>
        </div>
        <YouTubeGrid :key="selected" :videos="filtered.slice(0, shown)" :series-labels="selected === 'all' ? labels : {}"
          :featured="filtered.length >= 4" />
        <div v-if="shown < filtered.length" class="text-center mt-10">
          <button class="btn-more" @click="shown += 9">
            <i class="fas fa-plus" /> Load more videos
            <span class="text-gray-400 font-medium">({{ filtered.length - shown }} more)</span>
          </button>
        </div>
      </section>

      <!-- Telegram posts in this series -->
      <section v-if="tgFiltered.length" class="mt-16">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 class="text-xl md:text-2xl font-extrabold text-gray-900">
              <i class="fab fa-telegram text-sky-500 mr-2" />{{ active ? `${active.label} on Telegram` : 'Fresh on Telegram' }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">Tap a post to open it in Telegram and download.</p>
          </div>
          <a href="https://t.me/zioncitymessages" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-sky-600 hover:underline">
            Open the channel <i class="fas fa-arrow-right text-xs" />
          </a>
        </div>
        <TelegramFeed :posts="tgFiltered.slice(0, tgShown)" />
        <div v-if="tgShown < tgFiltered.length" class="text-center mt-8">
          <button class="btn-more" @click="tgShown += 6"><i class="fas fa-plus" /> View more posts</button>
        </div>
      </section>

      <!-- Instagram: the series' own account (e.g. @HOSA_AocmiZc, @Apokalupsisdev) -->
      <section v-if="igFiltered.length || active?.instagram" class="mt-16">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 class="text-xl md:text-2xl font-extrabold text-gray-900">
              <i class="fab fa-instagram text-pink-500 mr-2" />{{ active?.instagram ? `@${active.instagram.username}` : 'From Instagram' }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">Photos and highlights, updated automatically from Instagram.</p>
          </div>
          <a v-if="active?.instagram" :href="active.instagram.url" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-pink-600 hover:underline">
            Follow on Instagram <i class="fas fa-arrow-right text-xs" />
          </a>
        </div>
        <InstagramFeed :key="selected" :posts="igFiltered" :account="active?.instagram" />
      </section>

      <p v-if="!pending && !filtered.length && !tgFiltered.length && !igFiltered.length && !active?.instagram" class="text-center text-gray-400 py-20">
        Nothing in this series yet. Check back soon!
      </p>
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const router = useRouter()
const { data, pending } = useFetch('/api/social', { query: { source: 'media' }, key: 'media-library' })

const series = computed(() => data.value?.series || [])
const videos = computed(() => data.value?.videos || [])
const telegram = computed(() => data.value?.telegram || [])
const labels = computed(() => Object.fromEntries(series.value.map((s) => [s.key, s.short || s.label])))

// The selected series lives in the URL (?series=hosa) so links from the menu and homepage work.
const selected = computed({
  get: () => (route.query.series ? String(route.query.series) : 'all'),
  set: (v) => router.replace({ query: v === 'all' ? {} : { series: v } }),
})
const active = computed(() => series.value.find((s) => s.key === selected.value) || null)
const filtered = computed(() => (selected.value === 'all' ? videos.value : videos.value.filter((v) => v.series === selected.value)))
const tgFiltered = computed(() => (selected.value === 'all' ? telegram.value : telegram.value.filter((p) => p.series === selected.value)))
const instagram = computed(() => data.value?.instagram || [])
const igFiltered = computed(() => (selected.value === 'all' ? instagram.value : instagram.value.filter((p) => p.series === selected.value)))

const shown = ref(9)
const tgShown = ref(6)
watch(selected, () => { shown.value = 9; tgShown.value = 6 })

useHead(() => ({ title: active.value ? `${active.value.label} | Media` : 'Media Library' }))
</script>

<style scoped>
.swap-enter-active, .swap-leave-active { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.swap-enter-from { opacity: 0; transform: translateY(14px); }
.swap-leave-to { opacity: 0; transform: translateY(-10px); }
.media-cover { animation: coverIn 1s ease both; }
@keyframes coverIn { from { opacity: 0; } to { opacity: 0.2; } }
</style>
