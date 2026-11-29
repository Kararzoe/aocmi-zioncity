// Live social feeds for AOCMI Zion City (auto-imported in server code).
// - YouTube: public RSS feeds (no API key) + live-stream detection
// - Telegram: public channel preview at t.me/s/<channel> (no bot token)
// - Facebook: Graph API, only when FACEBOOK_PAGE_ID + FACEBOOK_PAGE_ACCESS_TOKEN are set
//
// Every fetcher is cached and never throws: on failure it returns an empty
// list so pages fall back to local images instead of breaking.

export interface Video {
  id: string
  title: string
  url: string
  thumbnail: string
  publishedAt: string
  views: number
  channel: string
}
export interface TelegramPost {
  id: number
  url: string
  date: string | null
  title: string
  text: string
  photos: string[]
  image: string | null
  hasVideo: boolean
}
export interface LivePhoto {
  src: string
  url: string | null
  caption: string
  date: string | null
  source: 'facebook' | 'telegram' | 'local'
}

export const SOCIAL = {
  youtube: {
    church: {
      id: process.env.YOUTUBE_CHANNEL_ID || 'UC3cXZQLKctAo-gsMLDvW--w',
      url: 'https://youtube.com/@aocmizioncity',
      name: 'AOCMI Zion City',
    },
    president: {
      id: process.env.YOUTUBE_PPS_CHANNEL_ID || 'UC0JtokcALpiZkNKGM55AWJA',
      url: 'https://youtube.com/@drprincebuma',
      name: 'Dr. Prince Buma',
    },
  },
  telegram: {
    channel: process.env.TELEGRAM_CHANNEL || 'zioncitymessages',
    url: `https://t.me/${process.env.TELEGRAM_CHANNEL || 'zioncitymessages'}`,
  },
  facebook: { url: 'https://www.facebook.com/aocmizioncity' },
}

export const GRAPH = `https://graph.facebook.com/${process.env.FACEBOOK_GRAPH_VERSION || 'v21.0'}`

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

async function fetchText(url: string) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.text()
}

function decodeEntities(s = '') {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}

/* ───────────────────────────── YouTube ───────────────────────────── */

type ChannelKey = 'church' | 'president'

export const getYouTubeVideos = defineCachedFunction(
  async (channel: ChannelKey = 'church', limit = 6): Promise<Video[]> => {
    const ch = SOCIAL.youtube[channel] || SOCIAL.youtube.church
    try {
      const xml = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.id}`)
      const seen = new Set<string>()
      const videos: Video[] = []
      for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
        const pick = (re: RegExp) => (entry.match(re) || [])[1] || ''
        const id = pick(/<yt:videoId>([^<]+)/)
        const title = decodeEntities(pick(/<title>([^<]*)/)).trim()
        // The channel often uploads the same service twice (stream + edit, slightly different
        // titles). Treat videos with the same title start on the same day as one.
        const key = title.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 24) + pick(/<published>(\d{4}-\d\d-\d\d)/)
        if (!id || seen.has(key)) continue
        seen.add(key)
        videos.push({
          id,
          title,
          url: `https://www.youtube.com/watch?v=${id}`,
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          publishedAt: pick(/<published>([^<]+)/),
          views: Number(pick(/<media:statistics views="(\d+)"/)) || 0,
          channel: ch.name,
        })
        if (videos.length >= limit) break
      }
      return videos
    } catch (e: any) {
      console.error('[social] YouTube feed failed:', e.message)
      return []
    }
  },
  { name: 'yt-videos', maxAge: 1800, swr: true },
)

export const getYouTubeLiveStatus = defineCachedFunction(
  async (): Promise<{ status: 'live' | 'upcoming' | 'offline'; videoId: string | null }> => {
    try {
      const html = await fetchText(`https://www.youtube.com/channel/${SOCIAL.youtube.church.id}/live`)
      const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || ''
      const videoId = (canonical.match(/watch\?v=([\w-]{11})/) || [])[1]
      if (!videoId) return { status: 'offline', videoId: null }
      if (/"isUpcoming":true/.test(html)) return { status: 'upcoming', videoId }
      return { status: 'live', videoId }
    } catch (e: any) {
      console.error('[social] YouTube live check failed:', e.message)
      return { status: 'offline', videoId: null }
    }
  },
  { name: 'yt-live', maxAge: 120, swr: true },
)

/* ───────────────────────────── Telegram ───────────────────────────── */

function telegramTextToPlain(fragment: string) {
  return decodeEntities(
    fragment
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<i class="emoji"[^>]*><b>([^<]*)<\/b><\/i>/g, '$1')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n')
}

function parseTelegramPage(html: string, channel: string): TelegramPost[] {
  const posts: TelegramPost[] = []
  for (const chunk of html.split('<div class="tgme_widget_message_wrap').slice(1)) {
    const post = (chunk.match(/data-post="([^"]+)"/) || [])[1]
    if (!post) continue
    const id = Number(post.split('/')[1])
    const textHtml = (chunk.match(/class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || ''
    const text = telegramTextToPlain(textHtml)
    const photos = [
      ...chunk.matchAll(/tgme_widget_message_photo_wrap[^"]*"[^>]*background-image:url\('([^']+)'\)/g),
    ].map((m) => m[1])
    const videoThumb = (chunk.match(/tgme_widget_message_video_thumb"[^>]*background-image:url\('([^']+)'\)/) || [])[1]
    const lines = text.split('\n')
    // Series posts put the name on line 1 and the topic on line 2 ("APOKALUPSIS" / "NEVER TURN FROM GOD").
    const title = lines[0] && lines[0].length < 16 && lines[1] ? `${lines[0]}: ${lines[1]}` : lines[0] || ''
    posts.push({
      id,
      url: `https://t.me/${channel}/${id}`,
      date: (chunk.match(/datetime="([^"]+)"/) || [])[1] || null,
      title: title.slice(0, 120),
      text,
      photos,
      image: photos[0] || videoThumb || null,
      hasVideo: Boolean(videoThumb),
    })
  }
  return posts
}

/** Latest ~40 posts from the public Telegram channel, newest first. */
export const getTelegramPosts = defineCachedFunction(
  async (): Promise<TelegramPost[]> => {
    const channel = SOCIAL.telegram.channel
    const all: TelegramPost[] = []
    try {
      let before: number | null = null
      for (let p = 0; p < 2; p++) {
        const html = await fetchText(`https://t.me/s/${channel}${before ? `?before=${before}` : ''}`)
        const posts = parseTelegramPage(html, channel)
        if (!posts.length) break
        all.push(...posts)
        before = Math.min(...posts.map((x) => x.id))
      }
    } catch (e: any) {
      console.error('[social] Telegram feed failed:', e.message)
    }
    const unique = [...new Map(all.map((p) => [p.id, p])).values()]
    return unique.sort((a, b) => b.id - a.id)
  },
  { name: 'tg-posts', maxAge: 900, swr: true },
)

/** Posts with a caption, for "download this message" lists. */
export async function getTelegramMessages(limit = 6) {
  const posts = await getTelegramPosts()
  return posts.filter((p) => p.title && p.title.length > 3).slice(0, limit)
}

/** Recent photos from the Telegram channel. Prefers albums (service photos) over single flyers. */
export async function getTelegramPhotos(limit = 24): Promise<LivePhoto[]> {
  const posts = await getTelegramPosts()
  const toPhotos = (list: TelegramPost[]): LivePhoto[] =>
    list.flatMap((p) =>
      p.photos.map((src) => ({ src, url: p.url, caption: p.title, date: p.date, source: 'telegram' as const })),
    )
  const albums = toPhotos(posts.filter((p) => p.photos.length >= 3))
  return (albums.length >= 8 ? albums : toPhotos(posts)).slice(0, limit)
}

/* ───────────────────────────── Facebook ───────────────────────────── */

export function facebookConfigured() {
  return Boolean(process.env.FACEBOOK_PAGE_ID && process.env.FACEBOOK_PAGE_ACCESS_TOKEN)
}

export const getFacebookPhotos = defineCachedFunction(
  async (limit = 24): Promise<LivePhoto[]> => {
    if (!facebookConfigured()) return []
    try {
      const params = new URLSearchParams({
        type: 'uploaded',
        fields: 'images,name,created_time,link',
        limit: String(limit),
        access_token: process.env.FACEBOOK_PAGE_ACCESS_TOKEN!,
      })
      const res = await fetch(`${GRAPH}/${process.env.FACEBOOK_PAGE_ID}/photos?${params}`, {
        signal: AbortSignal.timeout(8000),
      })
      const json: any = await res.json()
      if (json.error) throw new Error(json.error.message)
      return (json.data || [])
        .filter((p: any) => p.images?.length)
        .map((p: any) => ({
          src: (p.images.find((i: any) => i.width <= 1080) || p.images[0]).source,
          url: p.link,
          caption: p.name || '',
          date: p.created_time,
          source: 'facebook' as const,
        }))
    } catch (e: any) {
      console.error('[social] Facebook photos failed:', e.message)
      return []
    }
  },
  { name: 'fb-photos', maxAge: 1800, swr: true },
)

/* ───────────────────────────── Combined ───────────────────────────── */

const LOCAL_PHOTOS: LivePhoto[] = [
  ...Array.from({ length: 12 }, (_, i) => `/img/church-${i + 1}.jpg`),
  '/img/photo_2026-03-16_21-51-09.jpg',
  '/img/photo_2026-03-16_21-53-52.jpg',
  '/img/photo_2026-03-16_21-54-09.jpg',
  '/img/photo_2026-03-16_21-54-37.jpg',
].map((src) => ({ src, url: null, caption: '', date: null, source: 'local' as const }))

/** Facebook photos first (when configured), then Telegram, topped up with local photos. */
export async function getLivePhotos(limit = 24): Promise<LivePhoto[]> {
  const [fb, tg] = await Promise.all([getFacebookPhotos(limit), getTelegramPhotos(limit)])
  const out = [...fb, ...tg]
  for (const p of LOCAL_PHOTOS) {
    if (out.length >= limit) break
    out.push(p)
  }
  return out.slice(0, limit)
}
