import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { getOrderSettings, newReference, MAX_COPIES } from '~/server/utils/devotionalOrders'

const bad = (message: string) => createError({ statusCode: 400, message })

export default defineEventHandler(async (event) => {
  if (event.method === 'GET') {
    await requireAuth(event)
    return { orders: await prisma.devotionalOrder.findMany({ orderBy: { id: 'desc' } }) }
  }

  if (event.method === 'POST') {
    const body = (await readBody(event)) || {}
    const text = (key: string, max: number) => String(body[key] ?? '').trim().slice(0, max)

    // Hidden field people never see; only bots fill it in
    if (text('website', 10)) throw bad('Could not place the order')

    const fullname = text('fullname', 120)
    const phone = text('phone', 30)
    const email = text('email', 160)
    const quantity = Number(body.quantity)
    const method = body.method === 'delivery' ? 'delivery' : 'pickup'
    const delivery = method === 'delivery'
    const address = delivery ? text('address', 300) : ''
    const city = delivery ? text('city', 80) : ''
    const state = delivery ? text('state', 80) : ''
    const country = delivery ? text('country', 80) : ''

    if (!fullname) throw bad('Please enter your name')
    const digits = phone.replace(/\D/g, '')
    if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 7 || digits.length > 15) throw bad('Please enter a valid phone number')
    if (email && !/^\S+@\S+\.\S+$/.test(email)) throw bad('Please enter a valid email address')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_COPIES)
      throw bad(`Choose between 1 and ${MAX_COPIES} copies. For more, please call us.`)
    if (delivery && (!address || !city || !state || !country)) throw bad('Please fill in the full delivery address')

    const settings = await getOrderSettings()
    if (!settings.open) throw createError({ statusCode: 409, message: 'Orders are closed at the moment' })

    const recent = await prisma.devotionalOrder.count({
      where: { phone, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    })
    if (recent >= 5) throw createError({ statusCode: 429, message: 'Too many orders from this number. Please call us instead.' })

    // The total always comes from the saved price, never from the browser
    const data = {
      fullname, phone, email, quantity, method, address, city, state, country,
      note: text('note', 500),
      edition: settings.edition,
      unitPrice: settings.price,
      total: settings.price * quantity,
    }
    for (let attempt = 0; ; attempt++) {
      try {
        const o = await prisma.devotionalOrder.create({ data: { ...data, reference: newReference() } })
        return { reference: o.reference, quantity: o.quantity, total: o.total, edition: o.edition, method: o.method }
      } catch (e: any) {
        if (e?.code !== 'P2002' || attempt >= 3) throw e // P2002: reference already taken, try another
      }
    }
  }

  throw createError({ statusCode: 405, message: 'Method not allowed' })
})
