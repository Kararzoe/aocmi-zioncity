import { randomInt } from 'node:crypto'
import { prisma } from '~/server/utils/prisma'

export const ORDER_STATUSES = ['new', 'paid', 'completed', 'cancelled']
export const MAX_COPIES = 1000

// Used until an admin saves their own values on /admin/devotional-orders
const DEFAULTS = { edition: 'July to December 2026', price: 500, open: true }

export async function getOrderSettings() {
  const row = await prisma.devotionalOrderSetting.findUnique({ where: { id: 1 } })
  return row ? { edition: row.edition, price: row.price, open: row.open } : DEFAULTS
}

// Short code people type as the transfer narration: no 0/O or 1/I to mix up
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newReference = () =>
  'APK-' + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')
