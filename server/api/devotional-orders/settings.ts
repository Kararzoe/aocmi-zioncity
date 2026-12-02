import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { getOrderSettings } from '~/server/utils/devotionalOrders'

// GET is public (the order page needs the price); PUT is for admins
export default defineEventHandler(async (event) => {
  if (event.method === 'GET') return getOrderSettings()

  if (event.method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)
    const edition = String(body?.edition || '').trim().slice(0, 100)
    const price = Number(body?.price)
    if (!edition) throw createError({ statusCode: 400, message: 'Enter the edition name' })
    if (!Number.isInteger(price) || price < 1 || price > 1_000_000)
      throw createError({ statusCode: 400, message: 'Enter the price in naira, as a whole number' })
    const data = { edition, price, open: body.open === true }
    await prisma.devotionalOrderSetting.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data })
    return data
  }

  throw createError({ statusCode: 405, message: 'Method not allowed' })
})
