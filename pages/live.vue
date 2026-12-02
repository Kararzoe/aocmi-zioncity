<template>
  <div>
    <div class="pt-32 pb-40 text-white text-center relative aurora bg-[#0a1128]">
      <div class="max-w-4xl mx-auto px-4">
        <div :class="['animate-fade-in-up inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-xs md:text-sm font-bold mb-5',
          isLive ? 'bg-red-600 shadow-lg shadow-red-600/40' : 'bg-white/10 border border-white/20']">
          <span class="live-dot" />
          {{ isLive ? 'LIVE NOW' : live.status === 'upcoming' ? 'STARTING SOON' : 'OFFLINE • Next service Sunday 9:00 AM WAT' }}
        </div>
        <h1 class="animate-fade-in-scale animate-delay-1 text-4xl md:text-6xl font-extrabold tracking-tight">
          {{ isLive ? 'Join Us Live' : 'Watch Us Live' }}
        </h1>
        <p class="animate-fade-in-up animate-delay-2 text-white/70 mt-4 max-w-xl mx-auto">
          {{ isLive ? 'Our service is streaming right now from Zion City. Welcome home!' : "When we're not live, enjoy our most recent service below." }}
        </p>
      </div>
    </div>

    <div class="max-w-5xl mx-auto px-4 -mt-28 relative z-10">
      <ScrollReveal anim="zoomIn">
        <div class="aspect-video rounded-3xl overflow-hidden shadow-[0_40px_80px_-30px_rgba(10,17,40,0.7)] ring-1 ring-white/20 bg-black">
          <iframe v-if="embedId"
            :src="`https://www.youtube.com/embed/${embedId}?rel=0${isLive ? '&autoplay=1&mute=1' : ''}`"
            title="AOCMI Zion City Live" class="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen />
          <a v-else href="https://youtube.com/@aocmizioncity" target="_blank" rel="noopener noreferrer"
            class="w-full h-full flex flex-col items-center justify-center gap-3 text-white">
            <i class="fab fa-youtube text-6xl text-red-600" />
            <span class="font-semibold">Open our YouTube channel</span>
          </a>
        </div>
      </ScrollReveal>
      <p v-if="nowPlaying" class="text-center text-sm text-gray-500 mt-4">
        <i class="fas fa-history mr-1.5 text-purple-600" />
        Now showing: <span class="font-semibold text-gray-700">{{ nowPlaying.title.split('||')[0].trim() }}</span>
      </p>
    </div>

    <div class="max-w-6xl mx-auto px-4 py-16">
      <div class="grid md:grid-cols-3 gap-5 mb-16">
        <ScrollReveal v-for="(s, i) in serviceTimes" :key="s.title" anim="fadeUp" :delay="`${i * 0.12}s`">
          <component :is="s.href ? 'a' : 'div'" :href="s.href" :target="s.href ? '_blank' : undefined"
            class="block h-full bg-white p-6 rounded-3xl shadow-md border border-gray-100 text-center hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300">
            <div :class="`w-14 h-14 rounded-2xl ${s.color} flex items-center justify-center mx-auto mb-3`">
              <i :class="`fas ${s.icon} text-xl`" />
            </div>
            <h3 class="font-bold text-gray-900">{{ s.title }}</h3>
            <p class="text-gray-500 text-sm mt-1">{{ s.time }}</p>
          </component>
        </ScrollReveal>
      </div>

      <section v-if="moreVideos.length" class="mb-16">
        <ScrollReveal anim="fadeUp">
          <div class="flex items-end justify-between gap-4 mb-8">
            <div>
              <span class="purple-text text-xs">Catch up</span>
              <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mt-1">Recent Services</h2>
            </div>
            <a href="https://youtube.com/@aocmizioncity" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-red-600 hover:underline whitespace-nowrap">
              View all <i class="fas fa-arrow-right text-xs" />
            </a>
          </div>
        </ScrollReveal>
        <CollapsibleVideos :videos="moreVideos" :initial="2" :max="8" more-link="/media?series=gmp" more-label="All Sunday services" />
      </section>

      <section v-if="ppsVideos.length">
        <ScrollReveal anim="fadeUp">
          <div class="flex items-end justify-between gap-4 mb-8">
            <div>
              <span class="purple-text text-xs">Daily word</span>
              <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mt-1">From Dr. Prince Buma</h2>
            </div>
            <a href="https://youtube.com/@drprincebuma" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-red-600 hover:underline whitespace-nowrap">
              View all <i class="fas fa-arrow-right text-xs" />
            </a>
          </div>
        </ScrollReveal>
        <CollapsibleVideos :videos="ppsVideos" :initial="2" :max="8" more-link="/media?series=pps" more-label="All PPS teachings" />
      </section>
    </div>
  </div>
</template>

<script setup>
const { data: liveData } = useFetch('/api/social', { query: { source: 'live' } })
const { data: churchData } = useFetch('/api/social', { query: { source: 'youtube', channel: 'church', limit: 10 } })
const { data: ppsData } = useFetch('/api/social', { query: { source: 'youtube', channel: 'president', limit: 8 } })

const live = computed(() => liveData.value || { status: 'offline', videoId: null })
const churchVideos = computed(() => churchData.value || [])
const ppsVideos = computed(() => ppsData.value || [])
const isLive = computed(() => live.value.status === 'live')
const embedId = computed(() => live.value.videoId || churchVideos.value[0]?.id)
const moreVideos = computed(() => churchVideos.value.slice(1))
const nowPlaying = computed(() => (!live.value.videoId ? churchVideos.value[0] : null))

const serviceTimes = [
  { icon: 'fa-sun', color: 'text-amber-500 bg-amber-50', title: 'Sunday Service', time: 'Sundays • 9:00 AM WAT' },
  { icon: 'fa-pray', color: 'text-purple-600 bg-purple-50', title: 'Prayer & Communion', time: 'Fridays • 5:00 PM WAT' },
  { icon: 'fa-bell', color: 'text-red-500 bg-red-50', title: 'Never miss a stream', time: 'Subscribe & turn on notifications', href: 'https://youtube.com/@aocmizioncity?sub_confirmation=1' },
]
useHead({ title: 'Watch Live' })
</script>
