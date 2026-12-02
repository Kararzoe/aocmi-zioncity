<template>
  <div>
    <div class="pt-32 pb-20 text-white text-center" style="background: linear-gradient(135deg, #0a1128 0%, #1a237e 100%)">
      <span class="text-white/60 uppercase tracking-[0.2em] text-sm">Our Celestial Harbinger</span>
      <h1 class="text-4xl md:text-5xl font-bold mt-2">APOKALUPSIS</h1>
    </div>
    <div class="max-w-6xl mx-auto px-4 py-12">

      <!-- Order printed copies -->
      <NuxtLink to="/devotionals/order" class="group flex flex-col sm:flex-row items-center gap-6 rounded-3xl p-6 md:p-8 mb-12 text-white text-center sm:text-left shadow-lg" style="background: linear-gradient(135deg, #1a237e, #7c3aed)">
        <img src="/img/apokalupsis-cover.jpg" alt="Apokalupsis devotional cover" class="w-24 rounded-md shadow-2xl group-hover:-rotate-3 transition-transform duration-300" />
        <span class="flex-1">
          <span class="block text-xl md:text-2xl font-extrabold">Get your own printed copy</span>
          <span class="block text-white/75 text-sm mt-1">Order Apokalupsis for yourself, your family and friends. Pick up at church or have it delivered.</span>
        </span>
        <span class="bg-white text-[#1a237e] font-bold text-sm px-6 py-3 rounded-full shrink-0">Order copies <i class="fas fa-arrow-right text-xs ml-1" /></span>
      </NuxtLink>

      <!-- Church Account Details -->
      <div class="max-w-xl mx-auto mb-12">
        <div class="rounded-2xl overflow-hidden shadow-lg border border-gray-100" style="opacity:0;animation:slideUp 0.5s ease forwards">
          <div class="px-6 py-5 text-white flex items-center justify-between" style="background: linear-gradient(135deg, #00843D, #00a84f)">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <i class="fas fa-university text-white" />
              </div>
              <div>
                <p class="text-xs text-white/70 uppercase tracking-widest">Church Account Details</p>
                <p class="font-bold text-lg">Sterling Bank</p>
              </div>
            </div>
            <div class="text-white/20 text-5xl font-black">SB</div>
          </div>
          <div class="bg-white px-6 py-5 space-y-3">
            <div class="flex justify-between items-center border-b border-gray-100 pb-3">
              <span class="text-gray-400 text-xs">Account Name</span>
              <span class="font-bold text-sm">AOCMI ZION CITY (APOKALUPSIS)</span>
            </div>
            <div class="flex justify-between items-center gap-3">
              <div>
                <p class="text-gray-400 text-xs mb-1">Naira Account</p>
                <p class="font-mono font-bold text-[#1a237e] text-xl tracking-widest">0512611610</p>
              </div>
              <button @click="copy('0512611610')" class="flex items-center gap-1.5 bg-gray-50 hover:bg-[#1a237e] hover:text-white text-gray-500 text-xs font-semibold px-3 py-2 rounded-xl transition-all duration-200 shrink-0">
                <i :class="copied ? 'fas fa-check text-green-500' : 'fas fa-copy'" />
                <span>{{ copied ? 'Copied!' : 'Copy' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="grid md:grid-cols-3 gap-6">
        <NuxtLink v-for="d in devotionals" :key="d.id" :to="`/devotionals/${d.slug}`" class="messages-link group">
          <div class="card-hover bg-white">
            <div v-if="d.image" class="overflow-hidden">
              <img :src="d.image" :alt="d.title" class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div class="p-5">
              <p v-if="d.scripture" class="text-xs text-[#7c3aed] font-semibold mb-2">{{ d.scripture }}</p>
              <h3 class="font-bold mb-2">{{ d.title }}</h3>
              <p class="text-xs text-gray-400">{{ new Date(d.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) }}</p>
            </div>
          </div>
        </NuxtLink>
      </div>
      <!-- Live devotionals from Telegram + @Apokalupsisdev on Instagram (updates automatically) -->
      <section v-if="liveItems.length" :class="devotionals.length ? 'mt-16' : ''">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span class="purple-text text-xs">Daily word</span>
            <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mt-1">Latest Apokalupsis Devotionals</h2>
          </div>
          <div class="flex flex-wrap gap-3 text-sm">
            <a v-if="igAccount" :href="igAccount.url" target="_blank" rel="noopener noreferrer" class="font-semibold text-pink-600 hover:underline">
              <i class="fab fa-instagram" /> @{{ igAccount.username }}
            </a>
            <a href="https://t.me/zioncitymessages" target="_blank" rel="noopener noreferrer" class="font-semibold text-sky-600 hover:underline">
              <i class="fab fa-telegram" /> Telegram
            </a>
          </div>
        </div>
        <div class="grid md:grid-cols-2 gap-6">
          <ScrollReveal v-for="(d, i) in liveItems.slice(0, shown)" :key="d.id" anim="fadeUp" :delay="`${(i % 2) * 0.08}s`">
            <article class="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden h-full flex flex-col">
              <img v-if="d.image" :src="d.image" :alt="d.title" loading="lazy" referrerpolicy="no-referrer" class="w-full h-56 object-cover" />
              <div class="p-6 flex-1 flex flex-col">
                <p class="text-[11px] font-semibold uppercase tracking-wider text-[#7c3aed]">
                  <i :class="d.source === 'instagram' ? 'fab fa-instagram' : 'fab fa-telegram'" />
                  {{ d.date ? new Date(d.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '' }}
                </p>
                <h3 class="font-extrabold text-lg text-gray-900 mt-1 leading-snug">{{ d.title }}</h3>
                <p :class="['text-sm text-gray-600 leading-relaxed mt-3 whitespace-pre-line', open[d.id] ? '' : 'line-clamp-4']">{{ body(d) }}</p>
                <div class="mt-auto pt-4 flex items-center justify-between gap-3">
                  <button v-if="body(d).length > 220" type="button" class="text-sm font-semibold text-[#1a237e] hover:underline" @click="open[d.id] = !open[d.id]">
                    {{ open[d.id] ? 'Show less' : 'Read more' }}
                  </button>
                  <a :href="d.url" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-gray-500 hover:text-[#7c3aed] ml-auto">
                    Open on {{ d.source === 'instagram' ? 'Instagram' : 'Telegram' }} <i class="fas fa-arrow-right text-[10px]" />
                  </a>
                </div>
              </div>
            </article>
          </ScrollReveal>
        </div>
        <div v-if="liveItems.length > shown" class="text-center mt-8">
          <button type="button" class="btn-more" @click="shown += 4"><i class="fas fa-chevron-down" /> More devotionals</button>
        </div>
      </section>

      <div v-if="!devotionals.length && !liveItems.length" class="max-w-xl mx-auto mt-4">
        <InstagramFeed :posts="[]" :account="igAccount" />
      </div>
    </div>
  </div>
</template>

<script setup>
const { data } = useFetch('/api/devotionals')
const devotionals = computed(() => data.value?.devotionals || [])

const { data: live } = useFetch('/api/social', { query: { source: 'devotionals', limit: 30 } })
const liveItems = computed(() => live.value?.items || [])
const igAccount = computed(() => live.value?.instagram || { username: 'Apokalupsisdev', url: 'https://www.instagram.com/Apokalupsisdev/' })
const shown = ref(4)
const open = reactive({})
// the body without the title line(s) already shown as the heading
const body = (d) => {
  const lines = (d.text || '').split('\n')
  const drop = d.title.includes(':') && lines[1] ? 2 : 1
  return lines.slice(drop).join('\n').trim()
}
const copied = ref(false)
const copy = (text) => {
  navigator.clipboard.writeText(text)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}
useHead({ title: 'Apokalupsis Devotionals' })
</script>

<style scoped>
@keyframes slideUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
