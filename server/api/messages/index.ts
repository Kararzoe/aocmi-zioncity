import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { saveFile } from '~/server/utils/upload'
import { makeSlug } from '~/server/utils/slug'

export default defineEventHandler(async (event) => {
  if (event.method === 'GET') {
    const q = getQuery(event)
    const search = (q.search as string) || ''
    const page = parseInt((q.page as string) || '1')
    const perPage = 12
    const where = search ? { OR: [{ title: { contains: search, mode: 'insensitive' as const } }, { description: { contains: search, mode: 'insensitive' as const } }] } : {}
    const [messages, total] = await Promise.all([
      prisma.message.findMany({ where, orderBy: { id: 'desc' }, skip: (page - 1) * perPage, take: perPage, include: { series: true } }),
      prisma.message.count({ where }),
    ])
    // house style: no long dashes, even in text typed into the admin panel
    const clean = messages.map((m) => ({ ...m, title: noDash(m.title), description: noDash(m.description) }))
    return { messages: clean, total, pages: Math.ceil(total / perPage) }
  }

  if (event.method === 'POST') {
    const user = await requireAuth(event)
    const form = await readMultipartFormData(event)
    if (!form) throw createError({ statusCode: 400, message: 'No form data' })
    const get = (k: string) => form.find(f => f.name === k)
    const title = get('title')?.data.toString()
    const desc = get('desc')?.data.toString()
    const link = get('link')?.data.toString()
    const imgFile = get('img')
    const audioFile = get('audio')
    const seriesId = get('seriesId')?.data.toString()
    const seriesOrder = get('seriesOrder')?.data.toString()
    if (!title || !desc || !link || !imgFile) throw createError({ statusCode: 400, message: 'All fields required' })
    const image = await saveFile({ arrayBuffer: async () => imgFile.data.buffer, name: imgFile.filename || 'img.jpg' }, 'messages')
    const audio = audioFile?.data?.length
      ? await saveFile({ arrayBuffer: async () => audioFile.data.buffer, name: audioFile.filename || 'audio.mp3' }, 'messages/audio')
      : ''
    const message = await prisma.message.create({
      data: { userId: user.id, title: noDash(title), image, description: noDash(desc), link, audio, slug: makeSlug(title), seriesId: seriesId ? parseInt(seriesId) : null, seriesOrder: seriesOrder ? parseInt(seriesOrder) : null },
    })
    return message
  }
})
