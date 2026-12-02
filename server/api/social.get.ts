// Public JSON feed of AOCMI's live social content (all cached and refreshed automatically).
//   /api/social?source=home                 everything the homepage needs in one call
//   /api/social?source=media                full media library: series, videos, Telegram + Instagram posts
//   /api/social?source=series               series list with counts
//   /api/social?source=telegram             latest Telegram messages with download links
//   /api/social?source=youtube              latest videos (&channel=church|president)
//   /api/social?source=live                 YouTube live status
//   /api/social?source=photos               live photos (Instagram, Facebook, Telegram, local fallback)
//   /api/social?source=instagram            Instagram posts (&account=hosa|apokalupsis|main, or all)
//   /api/social?source=instagram-accounts   which Instagram accounts are connected
//   /api/social?source=devotionals          Apokalupsis devotionals from Telegram + Instagram
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const limit = Math.min(Number(q.limit) || 12, 100)
  setHeader(event, 'Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')

  switch (q.source) {
    case 'home': {
      const [library, live, telegram, photos, hero] = await Promise.all([
        getMediaLibrary(),
        getYouTubeLiveStatus(),
        getTelegramMessages(12),
        getLivePhotos(36),
        getHeroPhotos(8),
      ])
      return { series: library.series, videos: library.videos, live, telegram, photos, hero }
    }
    case 'media':
      return getMediaLibrary()
    case 'series': {
      const { series } = await getMediaLibrary()
      return series
    }
    case 'telegram':
      return getTelegramMessages(limit)
    case 'youtube':
      return getYouTubeVideos(q.channel === 'president' ? 'president' : 'church', limit)
    case 'live':
      return getYouTubeLiveStatus()
    case 'photos':
      return getLivePhotos(limit)
    case 'instagram': {
      const key = INSTAGRAM_ACCOUNTS.find((a) => a.key === q.account)?.key
      const posts = key ? await getInstagramPosts(key, 24) : await getAllInstagramPosts(24)
      return posts.slice(0, limit)
    }
    case 'instagram-accounts':
      return instagramAccounts()
    case 'devotionals': {
      // Apokalupsis devotionals: Telegram posts + @Apokalupsisdev Instagram posts, newest first
      const { telegram, instagram } = await getMediaLibrary()
      const items = [
        ...telegram.filter((p) => p.series === 'apokalupsis').map((p) => ({
          id: `tg-${p.id}`, source: 'telegram', url: p.url, date: p.date, title: p.title, text: p.text, image: p.image,
        })),
        ...instagram.filter((p) => p.series === 'apokalupsis').map((p) => ({
          id: `ig-${p.id}`, source: 'instagram', url: p.url, date: p.date, title: p.title, text: p.caption, image: p.image,
        })),
      ].sort((a, b) => String(b.date).localeCompare(String(a.date)))
      return { items: items.slice(0, limit), instagram: instagramAccounts().find((a) => a.key === 'apokalupsis') }
    }
    default:
      throw createError({ statusCode: 400, statusMessage: 'Use ?source=home|media|series|telegram|youtube|live|photos|instagram|instagram-accounts|devotionals' })
  }
})
