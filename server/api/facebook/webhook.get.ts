// Messenger webhook verification: Meta calls this once when you subscribe the webhook.
export default defineEventHandler((event) => {
  const q = getQuery(event)
  const token = process.env.FACEBOOK_VERIFY_TOKEN
  if (q['hub.mode'] === 'subscribe' && token && q['hub.verify_token'] === token) {
    setHeader(event, 'Content-Type', 'text/plain')
    return String(q['hub.challenge'] ?? '')
  }
  throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
})
