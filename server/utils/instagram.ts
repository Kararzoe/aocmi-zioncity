// Instagram feeds for AOCMI accounts, via Meta's official Instagram Graph API.
// Setup (tokens per account): see INSTAGRAM_SETUP.md. Accounts without a token are skipped,
// so the site keeps working and simply shows a "Follow on Instagram" link instead.

export interface InstagramPost {
  id: string
  url: string
  date: string
  caption: string
  title: string
  image: string
  images: string[]
  isVideo: boolean
  account: string
  series: string | null
}

export const INSTAGRAM_ACCOUNTS = [
  { key: 'hosa', username: 'HOSA_AocmiZc', series: 'hosa', label: 'HOSA' },
  { key: 'apokalupsis', username: 'Apokalupsisdev', series: 'apokalupsis', label: 'Apokalupsis Devotional' },
  { key: 'main', username: 'aocmizioncity', series: null, label: 'AOCMI Zion City' },
] as const

type AccountKey = (typeof INSTAGRAM_ACCOUNTS)[number]['key']

// INSTAGRAM_HOSA_TOKEN / INSTAGRAM_HOSA_USER_ID, INSTAGRAM_APOKALUPSIS_TOKEN / ..._USER_ID, INSTAGRAM_MAIN_TOKEN / ...
function credentials(key: AccountKey) {
  const k = key.toUpperCase()
  return { token: process.env[`INSTAGRAM_${k}_TOKEN`] || '', userId: process.env[`INSTAGRAM_${k}_USER_ID`] || '' }
}

export function instagramConfigured(key?: AccountKey) {
  return key ? Boolean(credentials(key).token) : INSTAGRAM_ACCOUNTS.some((a) => credentials(a.key).token)
}

const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}'
const cleanText = (s: string) => s.replace(/\s*[—–]\s*/g, ', ').trim()

export const getInstagramPosts = defineCachedFunction(
  async (key: AccountKey, limit = 24): Promise<InstagramPost[]> => {
    const account = INSTAGRAM_ACCOUNTS.find((a) => a.key === key)
    const { token, userId } = credentials(key)
    if (!account || !token) return []
    // Two official flavours of the API:
    //  - Facebook Login (Business account linked to a Facebook Page): graph.facebook.com/{ig-user-id}/media
    //  - Instagram Login (token from the Instagram API setup): graph.instagram.com/me/media
    const base = userId
      ? `https://graph.facebook.com/${process.env.FACEBOOK_GRAPH_VERSION || 'v21.0'}/${userId}/media`
      : 'https://graph.instagram.com/me/media'
    try {
      const params = new URLSearchParams({ fields: FIELDS, limit: String(limit), access_token: token })
      const res = await fetch(`${base}?${params}`, { signal: AbortSignal.timeout(8000) })
      const json: any = await res.json()
      if (json.error) throw new Error(json.error.message)
      return (json.data || [])
        .map((m: any): InstagramPost | null => {
          const kids = (m.children?.data || []) as any[]
          const pick = (x: any) => (x.media_type === 'VIDEO' ? x.thumbnail_url : x.media_url)
          const images = (kids.length ? kids.map(pick) : [pick(m)]).filter(Boolean)
          if (!images.length) return null
          const caption = cleanText(m.caption || '')
          const lines = caption.split('\n').map((l) => l.trim()).filter(Boolean)
          return {
            id: m.id,
            url: m.permalink,
            date: m.timestamp,
            caption,
            title: (lines[0] || account.label).slice(0, 120),
            image: images[0],
            images,
            isVideo: m.media_type === 'VIDEO',
            account: account.username,
            series: account.series,
          }
        })
        .filter(Boolean) as InstagramPost[]
    } catch (e: any) {
      console.error(`[instagram] @${account.username} failed:`, e.message)
      return []
    }
  },
  { name: 'ig-posts', maxAge: 1800, swr: true },
)

/** Posts from every configured account, newest first. */
export async function getAllInstagramPosts(limitPerAccount = 24) {
  const lists = await Promise.all(INSTAGRAM_ACCOUNTS.map((a) => getInstagramPosts(a.key, limitPerAccount)))
  return lists.flat().sort((a, b) => b.date.localeCompare(a.date))
}

/** Public info about each account (no secrets), for "Follow us" links and setup status. */
export function instagramAccounts() {
  return INSTAGRAM_ACCOUNTS.map((a) => ({
    key: a.key,
    username: a.username,
    label: a.label,
    series: a.series,
    url: `https://www.instagram.com/${a.username}/`,
    connected: instagramConfigured(a.key),
  }))
}
