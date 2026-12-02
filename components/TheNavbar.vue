<template>
  <nav :class="['fixed top-0 left-0 right-0 z-50 transition-all duration-300', scrolled || open ? 'bg-[#0a1128]/95 backdrop-blur-md shadow-lg py-2' : 'bg-transparent py-3']">
    <div class="max-w-7xl mx-auto px-4 flex items-center justify-between">
      <NuxtLink to="/" class="shrink-0">
        <img src="/img/logo.png" alt="AOCMI" :class="['w-auto transition-all duration-300', scrolled ? 'h-12 md:h-14' : 'h-16 md:h-20']" />
      </NuxtLink>

      <!-- Desktop -->
      <div class="hidden lg:flex items-center gap-7">
        <NuxtLink to="/" :class="linkClass(route.path === '/')">Home</NuxtLink>

        <div v-for="g in groups" :key="g.label" :class="['nav-dd', { open: openGroup === g.label }]"
          @mouseleave="openGroup = null">
          <button type="button" :class="[linkClass(groupActive(g)), 'inline-flex items-center gap-1.5']"
            :aria-expanded="openGroup === g.label" @click="openGroup = openGroup === g.label ? null : g.label">
            {{ g.label }} <i class="fas fa-chevron-down text-[8px] opacity-70" />
          </button>
          <div class="nav-dd-panel">
            <NuxtLink v-for="l in g.links" :key="l.href" :to="l.href" class="nav-dd-item" @click="openGroup = null">
              <span class="nav-dd-icon"><i :class="`fas ${l.icon}`" /></span>
              <span class="min-w-0">
                <span class="block text-[13px] font-semibold">{{ l.label }}</span>
                <span v-if="l.sub" class="block text-[11px] text-white/50 truncate">{{ l.sub }}</span>
              </span>
            </NuxtLink>
            <NuxtLink v-if="g.footer" :to="g.footer.href" class="block text-center text-[11px] font-semibold text-purple-300 hover:text-white py-2 mt-1 border-t border-white/10"
              @click="openGroup = null">
              {{ g.footer.label }} <i class="fas fa-arrow-right text-[9px] ml-1" />
            </NuxtLink>
          </div>
        </div>

        <NuxtLink to="/givings" :class="linkClass(route.path === '/givings')">Givings</NuxtLink>
        <NuxtLink to="/store" :class="linkClass(route.path === '/store')">Store</NuxtLink>
        <NuxtLink to="/live"
          :class="['inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider transition-all px-3 py-1.5 rounded-full', isLive ? 'bg-red-600 text-white shadow-lg shadow-red-600/40' : 'text-white/80 hover:text-white border border-white/15 hover:border-white/40']">
          <span :class="['w-1.5 h-1.5 rounded-full', isLive ? 'bg-white animate-pulse' : 'bg-red-500']" />
          {{ isLive ? 'LIVE NOW' : 'Watch Live' }}
        </NuxtLink>
      </div>

      <div class="hidden lg:flex items-center gap-3">
        <a v-for="s in socials" :key="s.icon" :href="s.href" target="_blank" :aria-label="s.label"
          class="text-white/60 hover:text-white transition-colors text-sm">
          <i :class="`fab ${s.icon}`" />
        </a>
      </div>

      <button class="lg:hidden text-white text-xl p-2" :aria-label="open ? 'Close menu' : 'Open menu'" @click="open = !open">
        <i :class="`fas ${open ? 'fa-times' : 'fa-bars'}`" />
      </button>
    </div>

    <!-- Mobile -->
    <Transition name="mnav">
      <div v-if="open" class="lg:hidden bg-[#0a1128] border-t border-white/10 mt-2 absolute top-full left-0 right-0 z-50 shadow-2xl max-h-[80vh] overflow-y-auto">
        <div class="max-w-7xl mx-auto px-4 py-4 space-y-1">
          <NuxtLink to="/live" :class="['flex items-center gap-2 py-2.5 px-3 rounded-lg text-sm font-bold', isLive ? 'bg-red-600 text-white' : 'text-white bg-white/5']">
            <span :class="['w-2 h-2 rounded-full', isLive ? 'bg-white animate-pulse' : 'bg-red-500']" /> {{ isLive ? 'LIVE NOW: Join the service' : 'Watch Live' }}
          </NuxtLink>
          <NuxtLink to="/" :class="mobileLink(route.path === '/')">Home</NuxtLink>
          <div v-for="g in groups" :key="g.label">
            <button class="w-full flex items-center justify-between py-2.5 px-3 rounded-lg text-sm text-white/80 hover:bg-white/5"
              @click="mobileGroup = mobileGroup === g.label ? null : g.label">
              <span class="flex items-center gap-2"><i :class="`fas ${g.icon} text-xs w-4`" /> {{ g.label }}</span>
              <i :class="`fas fa-chevron-down text-[10px] transition-transform ${mobileGroup === g.label ? 'rotate-180' : ''}`" />
            </button>
            <div v-if="mobileGroup === g.label" class="ml-4 mt-1 space-y-1 border-l border-white/10 pl-3">
              <NuxtLink v-for="l in g.links" :key="l.href" :to="l.href"
                class="flex items-center gap-3 py-2 px-3 rounded-lg text-sm text-white/65 hover:bg-white/5 hover:text-white">
                <i :class="`fas ${l.icon} text-xs w-4 text-purple-300`" /> {{ l.label }}
              </NuxtLink>
            </div>
          </div>
          <NuxtLink to="/givings" :class="mobileLink(route.path === '/givings')">Givings</NuxtLink>
          <NuxtLink to="/store" :class="mobileLink(route.path === '/store')">Store</NuxtLink>
          <div class="flex gap-4 px-3 pt-3 border-t border-white/10 mt-2">
            <a v-for="s in socials" :key="s.icon" :href="s.href" target="_blank" :aria-label="s.label" class="text-white/60 hover:text-white text-lg">
              <i :class="`fab ${s.icon}`" />
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<script setup>
const route = useRoute()
const open = ref(false)
const openGroup = ref(null)
const mobileGroup = ref(null)
const scrolled = ref(false)

watch(() => route.fullPath, () => { open.value = false; openGroup.value = null; mobileGroup.value = null })

const onScroll = () => { scrolled.value = window.scrollY > 20 }
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

// Real live status from YouTube (server-cached for 2 minutes)
const { data: liveData } = useFetch('/api/social', { query: { source: 'live' }, key: 'nav-live', server: false, lazy: true })
const isLive = computed(() => liveData.value?.status === 'live')

// Series come from the media library, so new series appear in the menu automatically
const { data: seriesData } = useFetch('/api/social', { query: { source: 'series' }, key: 'nav-series', lazy: true })

const groups = computed(() => [
  {
    label: 'Watch & Listen', icon: 'fa-play-circle',
    links: [
      { href: '/media', label: 'Media Library', sub: 'Every service & teaching by series', icon: 'fa-photo-film' },
      { href: '/live', label: 'Watch Live', sub: 'Sundays 9:00 AM WAT', icon: 'fa-tower-broadcast' },
      { href: '/our-messages', label: 'Messages', sub: 'Audio sermons & downloads', icon: 'fa-headphones' },
      { href: '/devotionals', label: 'Apokalupsis Devotionals', sub: 'Daily word', icon: 'fa-book-open' },
      { href: '/our-music', label: 'Music', sub: 'Worship & praise', icon: 'fa-music' },
    ],
  },
  {
    label: 'Series', icon: 'fa-layer-group',
    links: (seriesData.value || []).map((s) => ({
      href: `/media?series=${s.key}`, label: s.label, icon: s.icon,
      sub: `${s.count} video${s.count === 1 ? '' : 's'}${s.telegramCount ? ` • ${s.telegramCount} on Telegram` : ''}`,
    })),
    footer: { href: '/media', label: 'Browse the whole library' },
  },
  {
    label: 'Ministry', icon: 'fa-church',
    links: [
      { href: '/media?series=hosa', label: 'HOSA', sub: 'His Outstretched Arm: outreach & evangelism', icon: 'fa-hands-holding-circle' },
      { href: '/devotionals', label: 'Apokalupsis', sub: 'Daily devotionals & Apokalupsis Sunday', icon: 'fa-book-open' },
      { href: '/devotionals/order', label: 'Order the Devotional', sub: 'Get printed copies of Apokalupsis', icon: 'fa-cart-shopping' },
      { href: '/about-us', label: 'About Us', sub: 'Our story & leadership', icon: 'fa-circle-info' },
      { href: '/events', label: 'Events', sub: 'Church calendar', icon: 'fa-calendar-days' },
      { href: '/news', label: 'News', sub: 'Updates & announcements', icon: 'fa-newspaper' },
      { href: '/healing-school', label: 'Healing School', sub: 'Register & testimonies', icon: 'fa-hand-holding-medical' },
      { href: '/testimonies', label: 'Testimonies', sub: 'What God is doing', icon: 'fa-star' },
      { href: '/gallery', label: 'Gallery', sub: 'Photos from our services', icon: 'fa-images' },
    ],
  },
].filter((g) => g.links.length))

const groupActive = (g) => g.links.some((l) => l.href.split('?')[0] === route.path)
const linkClass = (active) => ['text-[11px] uppercase tracking-wider font-medium transition-colors hover:text-white', active ? 'text-white' : 'text-white/70']
const mobileLink = (active) => ['block py-2.5 px-3 rounded-lg text-sm transition-colors', active ? 'bg-white/10 text-white font-semibold' : 'text-white/80 hover:bg-white/5 hover:text-white']

const socials = [
  { href: 'https://youtube.com/@aocmizioncity', icon: 'fa-youtube', label: 'YouTube' },
  { href: 'https://www.facebook.com/aocmizioncity', icon: 'fa-facebook', label: 'Facebook' },
  { href: 'https://t.me/zioncitymessages', icon: 'fa-telegram', label: 'Telegram' },
  { href: 'https://instagram.com/aocmizioncity', icon: 'fa-instagram', label: 'Instagram' },
]
</script>

<style scoped>
.mnav-enter-active, .mnav-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.mnav-enter-from, .mnav-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
