// Facebook Messenger auto-reply for the AOCMI Zion City page.
//
// Anyone who messages the Facebook page gets an instant reply with the latest
// messages from the Telegram channel (each with a "Download on Telegram" button).
// Messages containing "live", "watch", "youtube"... get the YouTube live/latest link.
// Setup steps: see FACEBOOK_SETUP.md.
//
// Env: FACEBOOK_VERIFY_TOKEN, FACEBOOK_APP_SECRET, FACEBOOK_PAGE_ACCESS_TOKEN
import crypto from 'node:crypto'

function validSignature(raw: string, header?: string | null) {
  const secret = process.env.FACEBOOK_APP_SECRET
  if (!secret) return true // allow testing before the secret is set
  if (!header?.startsWith('sha256=')) return false
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex')
  const given = header.slice(7)
  return given.length === expected.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected))
}

async function send(psid: string, message: any) {
  const res = await fetch(`${GRAPH}/me/messages?access_token=${process.env.FACEBOOK_PAGE_ACCESS_TOKEN}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipient: { id: psid }, messaging_type: 'RESPONSE', message }),
  })
  if (!res.ok) console.error('[messenger] send failed:', await res.text())
}

const clip = (s: string, n = 80) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
const fmtDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

async function replyWithMessages(psid: string) {
  const posts = await getTelegramMessages(8)
  await send(psid, {
    text:
      'Hello and welcome to AOCMI Zion City 🙌\n\n' +
      'Here are our latest messages. Tap "Download on Telegram" to listen or save the audio. ' +
      'You can also reply LIVE to watch our service on YouTube.',
  })
  if (!posts.length) {
    await send(psid, {
      attachment: {
        type: 'template',
        payload: {
          template_type: 'button',
          text: 'All our messages are on Telegram:',
          buttons: [{ type: 'web_url', url: SOCIAL.telegram.url, title: 'Open Telegram channel' }],
        },
      },
    })
    return
  }
  await send(psid, {
    attachment: {
      type: 'template',
      payload: {
        template_type: 'generic',
        elements: posts.map((p) => ({
          title: clip(p.title || 'AOCMI Zion City message'),
          subtitle: clip([fmtDate(p.date), 'Dr. Prince Buma'].filter(Boolean).join(' • ')),
          ...(p.image ? { image_url: p.image } : {}),
          default_action: { type: 'web_url', url: p.url },
          buttons: [
            { type: 'web_url', url: p.url, title: 'Download on Telegram' },
            { type: 'web_url', url: SOCIAL.telegram.url, title: 'Open the channel' },
          ],
        })),
      },
    },
  })
}

async function replyWithLive(psid: string) {
  const [live, videos] = await Promise.all([getYouTubeLiveStatus(), getYouTubeVideos('church', 1)])
  const watchUrl = live.videoId
    ? `https://www.youtube.com/watch?v=${live.videoId}`
    : videos[0]?.url || SOCIAL.youtube.church.url
  await send(psid, {
    attachment: {
      type: 'template',
      payload: {
        template_type: 'button',
        text:
          live.status === 'live'
            ? '🔴 We are LIVE right now! Join the service:'
            : "We're not live at the moment. Sunday service is at 9:00 AM WAT and Friday prayer at 5:00 PM WAT. Here's our latest service:",
        buttons: [
          { type: 'web_url', url: watchUrl, title: live.status === 'live' ? 'Watch live' : 'Watch latest' },
          { type: 'web_url', url: SOCIAL.youtube.church.url, title: 'YouTube channel' },
        ],
      },
    },
  })
}

async function handleEvent(ev: any) {
  const psid = ev.sender?.id
  if (!psid || ev.message?.is_echo) return
  if (!ev.message && !ev.postback) return // ignore reads, deliveries, reactions
  const text = String(ev.message?.text || ev.postback?.payload || ev.postback?.title || '').toLowerCase()
  if (/\b(live|watch|youtube|stream|service)\b/.test(text)) return replyWithLive(psid)
  return replyWithMessages(psid)
}

export default defineEventHandler(async (event) => {
  const raw = (await readRawBody(event, 'utf8')) || ''
  if (!validSignature(raw, getHeader(event, 'x-hub-signature-256'))) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid signature' })
  }
  if (!process.env.FACEBOOK_PAGE_ACCESS_TOKEN) {
    console.error('[messenger] FACEBOOK_PAGE_ACCESS_TOKEN is not set')
    return { ok: true }
  }
  let body: any
  try {
    body = JSON.parse(raw)
  } catch {
    throw createError({ statusCode: 400, statusMessage: 'Bad JSON' })
  }
  if (body.object !== 'page') throw createError({ statusCode: 404 })

  const events = (body.entry || []).flatMap((e: any) => e.messaging || [])
  // Meta expects a 200 within ~20s; awaiting keeps the serverless function alive until replies are sent.
  await Promise.allSettled(events.map(handleEvent))
  return { ok: true }
})
