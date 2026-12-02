<template>
  <div>
    <div class="pt-32 pb-16 text-white text-center aurora bg-[#0a1128]">
      <span class="animate-fade-in-up inline-flex items-center gap-2 text-white/70 uppercase tracking-[0.2em] text-xs md:text-sm">
        <span class="live-dot" /> Pictorial Moments
      </span>
      <h1 class="animate-fade-in-scale animate-delay-1 text-4xl md:text-6xl font-extrabold mt-3 tracking-tight">Live at AOCMI-ZIONCITY</h1>
      <p class="animate-fade-in-up animate-delay-2 text-white/70 mt-4 max-w-xl mx-auto px-4">
        Fresh photos from our latest services, straight from our social channels.
      </p>
      <div class="mt-12">
        <PhotoMarquee :photos="marquee" />
      </div>
    </div>

    <section v-if="livePhotos.length" class="max-w-6xl mx-auto px-4 pt-16">
      <ScrollReveal anim="fadeUp">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span class="purple-text text-xs">Updated automatically</span>
            <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mt-1">Latest from our services</h2>
          </div>
          <div class="flex gap-4 text-sm">
            <a href="https://www.facebook.com/aocmizioncity" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 font-semibold text-blue-600 hover:underline">
              <i class="fab fa-facebook" /> Facebook
            </a>
            <a href="https://t.me/zioncitymessages" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 font-semibold text-sky-600 hover:underline">
              <i class="fab fa-telegram" /> Telegram
            </a>
            <a href="https://www.instagram.com/aocmizioncity/" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 font-semibold text-pink-600 hover:underline">
              <i class="fab fa-instagram" /> Instagram
            </a>
          </div>
        </div>
      </ScrollReveal>
      <PhotoLightbox :images="livePhotos.slice(0, liveShown).map(p => p.src)" />
      <div v-if="livePhotos.length > liveShown" class="text-center mt-8">
        <button type="button" class="btn-more" @click="liveShown += 16">
          <i class="fas fa-images" /> Load more photos <span class="text-gray-400 font-medium">({{ livePhotos.length - liveShown }} more)</span>
        </button>
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-4 py-16">
      <ScrollReveal anim="fadeUp">
        <div class="mb-6">
          <span class="purple-text text-xs">Archive</span>
          <h2 class="text-2xl md:text-3xl font-extrabold text-gray-900 mt-1">Moments to remember</h2>
        </div>
      </ScrollReveal>
      <p v-if="!photos.length" class="text-center text-gray-400">No photos uploaded yet.</p>
      <PhotoLightbox v-else :images="photos.map(p => p.img)" />
    </section>
  </div>
</template>

<script setup>
const { data } = useFetch('/api/gallery')
const { data: social } = useFetch('/api/social', { query: { source: 'photos', limit: 72 } })
const liveShown = ref(24)

const photos = computed(() => data.value?.photos || [])
const livePhotos = computed(() => (social.value || []).filter(p => p.source !== 'local'))
const marquee = computed(() => {
  const uploaded = photos.value.map(p => ({ src: p.img, url: null, caption: p.title || '', source: 'local' }))
  return [...livePhotos.value, ...uploaded].slice(0, 20)
})
useHead({ title: 'Gallery' })
</script>
