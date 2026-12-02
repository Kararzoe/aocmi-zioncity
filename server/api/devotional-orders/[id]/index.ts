import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { ORDER_STATUSES } from '~/server/utils/devotionalOrders'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 400, message: 'Invalid order' })

  if (event.method === 'PATCH') {
    const { status } = (await readBody(event)) || {}
    if (!ORDER_STATUSES.includes(status)) throw createError({ statusCode: 400, message: 'Invalid status' })
    await prisma.devotionalOrder.update({ where: { id }, data: { status } })
    return { ok: true }
  }

  if (event.method === 'DELETE') {
    await prisma.devotionalOrder.delete({ where: { id } })
    return { ok: true }
  }

  throw createError({ statusCode: 405, message: 'Method not allowed' })
})
