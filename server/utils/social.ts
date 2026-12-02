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
  series?: string
}

/* ───────────────────────────── Series (categories) ───────────────────────────── */
// Videos and Telegram posts are sorted into these by title. Order = display order.
export const SERIES = [
  { key: 'gmp', label: 'Grace, Mercy & Peace', short: 'Sunday Services', icon: 'fa-church', match: /GRACE\W*MERCY/i,
    desc: 'Our weekly Sunday celebration services from Zion City with Dr. Prince Buma.' },
  { key: 'apostolic', label: 'Apostolic Upgrades', short: 'Apostolic Upgrades', icon: 'fa-crown', match: /APOSTOLIC\s+UPGRADE/i,
    desc: 'Special apostolic services with visiting ministers: impartation, revelation and spiritual elevation.' },
  { key: 'apokalupsis', label: 'Apokalupsis', short: 'Apokalupsis', icon: 'fa-book-open', match: /APOKAL[UY]PSIS/i,
    desc: 'The revelation of the Word: Apokalupsis Sunday services and daily devotionals.' },
  { key: 'hosa', label: 'HOSA', short: 'HOSA', icon: 'fa-hands-holding-circle', match: /\bHOSA\b|OUTSTRETCHED\s+ARM/i,
    desc: 'His Outstretched Arm: outreach, evangelism and the HOSA Sunday celebrations.' },
  { key: 'healing', label: 'Healing School', short: 'Healing School', icon: 'fa-hand-holding-medical', match: /HEALING\s+SCHOOL/i,
    desc: 'Teachings and ministrations from the annual Healing School.' },
  { key: 'white-sunday', label: 'White Sunday', short: 'White Sunday', icon: 'fa-dove', match: /WHITE\s*SUNDAY/i,
    desc: 'A day of gratitude, thanksgiving, praise and worship to God.' },
  { key: 'pps', label: 'PPS Teachings', short: 'PPS Teachings', icon: 'fa-chalkboard-user', match: null,
    desc: 'Short, practical teachings and prophetic declarations from Dr. Prince Buma.' },
  { key: 'news', label: 'News Flash', short: 'News', icon: 'fa-bullhorn', match: /NEWS\s*FLASH/i,
    desc: 'Headlines and highlights from the life of the ministry.' },
] as const

export function seriesFor(title: string, fallback = 'gmp') {
  for (const s of SERIES) if (s.match && s.match.test(title)) return s.key
  return fallback
}
export interface TelegramPost {
  id: number
  url: string
  date: string | null
  title: string
  text: string
  photos: string[]
  /** true for each photo that is wider than tall (good hero material) */
  landscape: boolean[]
  image: string | null
  hasVideo: boolean
  series: string | null
}
export interface LivePhoto {
  src: string
  url: string | null
  caption: string
  date: string | null
  source: 'facebook' | 'telegram' | 'instagram' | 'local'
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

/** House style: no long dashes. "A — B" → "A, B"; ranges like "8th–14th" → "8th-14th". */
export function noDash(s = '') {
  return s.replace(/\s*—\s*/g, ', ').replace(/–/g, '-')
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
        const title = noDash(decodeEntities(pick(/<title>([^<]*)/))).trim()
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

/* ───────────────────────── YouTube archive (series) ───────────────────────── */

// "Streamed 7d ago", "2 weeks ago", "1mo ago" → approximate ISO date
function relativeToIso(text: string) {
  const m = text.match(/(\d+)\s*(second|sec|s|minute|min|m(?!o)|hour|hr|h|day|d|week|wk|w|month|mo|year|yr|y)/i)
  if (!m) return ''
  const n = Number(m[1])
  const u = m[2].toLowerCase()
  const hours =
    u.startsWith('s') ? 0 : u.startsWith('mi') || u === 'm' ? n / 60 : u.startsWith('h') ? n
      : u.startsWith('d') ? n * 24 : u.startsWith('w') ? n * 168 : u.startsWith('mo') ? n * 730 : n * 8760
  return new Date(Date.now() - hours * 3600_000).toISOString()
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
/** Service titles carry their date ("|| 29TH NOV. 2026."). Returns that day, or null. */
function dateFromTitle(title: string, near: string) {
  const m = title.toUpperCase().match(/\b(\d{1,2})\s*(?:ST|ND|RD|TH)?[\s.,]*(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*[\s.,]*(\d{4})?/)
  if (!m) return null
  const ref = near ? new Date(near) : new Date()
  let year = m[3] ? Number(m[3]) : ref.getUTCFullYear()
  let d = new Date(Date.UTC(year, MONTHS.indexOf(m[2]), Number(m[1]), 9))
  // no year in the title and the date lands in the future → it was last year
  if (!m[3] && d.getTime() - Date.now() > 7 * 86400_000) d = new Date(Date.UTC(year - 1, MONTHS.indexOf(m[2]), Number(m[1]), 9))
  return isNaN(d.getTime()) ? null : d.toISOString()
}

const unescapeJson = (s: string) => {
  try { return JSON.parse(`"${s}"`) as string } catch { return s }
}

/** Videos listed on a channel tab (e.g. /streams has ~30 past services, more than RSS's 15). */
async function scrapeChannelTab(channel: ChannelKey, tab: 'streams' | 'videos'): Promise<Video[]> {
  const ch = SOCIAL.youtube[channel]
  try {
    const html = await fetchText(`https://www.youtube.com/channel/${ch.id}/${tab}`)
    const out: Video[] = []
    for (const part of html.split('"lockupViewModel":{').slice(1)) {
      const id = (part.match(/"contentId":"([\w-]{11})"/) || [])[1]
      const title = noDash(unescapeJson((part.match(/"title":\{"content":"((?:[^"\\]|\\.)*)"/) || [])[1] || '')).trim()
      if (!id || !title) continue
      const meta = [...part.slice(0, 6000).matchAll(/"text":\{"content":"([^"]*)"/g)].map((m) => m[1])
      const when = meta.find((t) => /ago/i.test(t)) || ''
      const vm = (meta.find((t) => /^[\d,.]+\s*[KM]?(\s*views?)?$/i.test(t.trim())) || '').match(/([\d.,]+)\s*([KM]?)/i)
      const views = vm ? Math.round(Number(vm[1].replace(/,/g, '')) * ({ k: 1e3, m: 1e6 } as any)[vm[2].toLowerCase()] || Number(vm[1].replace(/,/g, ''))) : 0
      out.push({
        id, title, views, channel: ch.name,
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        publishedAt: relativeToIso(when),
      })
    }
    return out
  } catch (e: any) {
    console.error(`[social] YouTube ${tab} tab failed:`, e.message)
    return []
  }
}

/** Every video we can find, de-duplicated and tagged with a series, newest first. */
export const getMediaLibrary = defineCachedFunction(
  async () => {
    const [rssChurch, streams, uploads, rssPps, ppsUploads, posts, instagram] = await Promise.all([
      getYouTubeVideos('church', 15),
      scrapeChannelTab('church', 'streams'),
      scrapeChannelTab('church', 'videos'),
      getYouTubeVideos('president', 15),
      scrapeChannelTab('president', 'videos'),
      getTelegramPosts(),
      getAllInstagramPosts(24),
    ])
    const rssDates = new Map([...rssChurch, ...rssPps].map((v) => [v.id, v.publishedAt]))
    const seenIds = new Set<string>()
    const seenKeys = new Set<string>()
    const videos: Video[] = []
    const add = (list: Video[], fallbackSeries: string) => {
      for (const v of list) {
        const rssDate = rssDates.get(v.id)
        const titleDate = dateFromTitle(v.title, rssDate || v.publishedAt)
        const publishedAt = rssDate || titleDate || v.publishedAt
        const series = seriesFor(v.title, fallbackSeries)
        // The same service is often uploaded several times (stream restarts, edited upload)
        // under the same or a slightly different title: same title, or same series + same day.
        const keys = [v.title.toUpperCase().replace(/[^A-Z0-9]/g, '')]
        if ((rssDate || titleDate) && series !== 'pps') {
          // name before "||", minus any written date, keeps "PART 1/2/3" distinct
          const name = v.title.split('||')[0].toUpperCase()
            .replace(/\b\d{1,2}\s*(?:ST|ND|RD|TH)?[\s.,]*(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*[\s.,]*(?:\d{4})?/g, '')
            .replace(/[^A-Z0-9]/g, '')
          keys.push(`${series}|${name}|${publishedAt.slice(0, 10)}`)
        }
        if (seenIds.has(v.id) || keys.some((k) => seenKeys.has(k))) continue
        seenIds.add(v.id)
        keys.forEach((k) => seenKeys.add(k))
        videos.push({ ...v, publishedAt, series })
      }
    }
    add([...rssChurch, ...streams, ...uploads], 'gmp')
    add([...rssPps, ...ppsUploads], 'pps')
    videos.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))

    const telegram = posts.filter((p) => p.title.length > 3)
    const accounts = instagramAccounts()
    const series = SERIES.map((s) => {
      const vids = videos.filter((v) => v.series === s.key)
      const tg = telegram.filter((p) => p.series === s.key)
      const ig = instagram.filter((p) => p.series === s.key)
      const account = accounts.find((a) => a.series === s.key)
      return {
        key: s.key, label: s.label, short: s.short, icon: s.icon, desc: s.desc,
        count: vids.length, telegramCount: tg.length, instagramCount: ig.length,
        // the series' own Instagram account, shown as "Follow @..." even before it's connected
        instagram: account ? { username: account.username, url: account.url } : null,
        cover: ig[0]?.image || (vids[0] ? `https://i.ytimg.com/vi/${vids[0].id}/hqdefault.jpg` : tg[0]?.image || null),
        latest: [vids[0]?.publishedAt, tg[0]?.date, ig[0]?.date].filter(Boolean).sort().pop() || null,
      }
    }).filter((s) => s.count + s.telegramCount + s.instagramCount > 0 || s.instagram)

    return { series, videos, telegram, instagram }
  },
  { name: 'media-library-v3', maxAge: 1800, swr: true },
)

/** Landscape photos from recent service albums, for the homepage hero. */
export async function getHeroPhotos(limit = 4): Promise<LivePhoto[]> {
  const posts = await getTelegramPosts()
  const out: LivePhoto[] = []
  // Apokalupsis albums are photographed devotional pages: too much text behind a headline.
  for (const p of posts.filter((x) => x.photos.length >= 3 && x.series !== 'apokalupsis')) {
    // two photos per album so the hero shows many different services
    const picks = p.photos.filter((_, i) => p.landscape?.[i]).slice(0, 2)
    for (const src of picks) out.push({ src, url: p.url, caption: p.title, date: p.date, source: 'telegram' })
    if (out.length >= limit) break
  }
  return out.slice(0, limit)
}

/* ───────────────────────────── Telegram ───────────────────────────── */

function telegramTextToPlain(fragment: string) {
  return noDash(decodeEntities(
    fragment
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<i class="emoji"[^>]*><b>([^<]*)<\/b><\/i>/g, '$1')
      .replace(/<[^>]+>/g, ''),
  ))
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
    const photoMatches = [
      ...chunk.matchAll(/tgme_widget_message_photo_wrap[^"]*"[^>]*?style="([^"]*?)background-image:url\('([^']+)'\)/g),
    ]
    const photos = photoMatches.map((m) => m[2])
    const landscape = photoMatches.map((m) => {
      const w = Number((m[1].match(/width:(\d+)px/) || [])[1])
      const h = Number((m[1].match(/height:(\d+)px/) || [])[1])
      return w > 0 && h > 0 && w >= h * 1.2
    })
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
      landscape,
      image: photos[0] || videoThumb || null,
      hasVideo: Boolean(videoThumb),
      series: SERIES.find((s) => s.match && s.match.test(text.slice(0, 200)))?.key || null,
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
      // 5 pages ≈ 100 posts: plenty of service photos and message history
      for (let p = 0; p < 5; p++) {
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
  { name: 'tg-posts-v3', maxAge: 900, swr: true },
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

/** Photos from Instagram + Facebook (when connected) and Telegram, mixed together, topped up with local photos. */
export async function getLivePhotos(limit = 24): Promise<LivePhoto[]> {
  const [fb, tg, ig] = await Promise.all([
    getFacebookPhotos(limit),
    getTelegramPhotos(limit),
    getAllInstagramPosts(12),
  ])
  const igPhotos: LivePhoto[] = ig
    .filter((p) => !p.isVideo)
    .flatMap((p) => p.images.slice(0, 3).map((src) => ({ src, url: p.url, caption: p.title, date: p.date, source: 'instagram' as const })))
  // interleave the sources so one channel doesn't dominate
  const sources = [igPhotos, fb, tg].filter((l) => l.length)
  const out: LivePhoto[] = []
  for (let i = 0; out.length < limit && sources.some((l) => i < l.length); i++) {
    for (const l of sources) if (l[i] && out.length < limit) out.push(l[i])
  }
  for (const p of LOCAL_PHOTOS) {
    if (out.length >= limit) break
    out.push(p)
  }
  return out.slice(0, limit)
}
