// Public JSON feed of AOCMI's live social content.
//   /api/social?source=home       everything the homepage needs in one call
//   /api/social?source=telegram   latest Telegram messages with download links
//   /api/social?source=youtube    latest videos (&channel=church|president)
//   /api/social?source=live       YouTube live status
//   /api/social?source=photos     live photos (Facebook → Telegram → local fallback)
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const limit = Math.min(Number(q.limit) || 12, 50)
  setHeader(event, 'Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')

  switch (q.source) {
    case 'home': {
      const [churchVideos, ppsVideos, live, telegram, photos] = await Promise.all([
        getYouTubeVideos('church', 7),
        getYouTubeVideos('president', 6),
        getYouTubeLiveStatus(),
        getTelegramMessages(6),
        getLivePhotos(24),
      ])
      return { churchVideos, ppsVideos, live, telegram, photos }
    }
    case 'telegram':
      return getTelegramMessages(limit)
    case 'youtube':
      return getYouTubeVideos(q.channel === 'president' ? 'president' : 'church', limit)
    case 'live':
      return getYouTubeLiveStatus()
    case 'photos':
      return getLivePhotos(limit)
    default:
      throw createError({ statusCode: 400, statusMessage: 'Use ?source=home|telegram|youtube|live|photos' })
  }
})
