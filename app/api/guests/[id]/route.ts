import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { guests } from '@/lib/db/schema'
import { getAdminSession, jsonError, requestIsSameOrigin } from '@/lib/admin'
import { wedding } from '@/src/data/wedding'

const groups = new Set(['Family', 'Friends', 'Colleagues'])

function guestInput(body: unknown) {
  if (!body || typeof body !== 'object') return null
  const value = body as Record<string, unknown>
  const guestName = typeof value.guestName === 'string' ? value.guestName.trim() : ''
  const phone = typeof value.phone === 'string' ? value.phone.trim() : ''
  const telegramUsername = typeof value.telegramUsername === 'string' ? value.telegramUsername.trim().replace(/^@/, '') : ''
  const guestGroup = typeof value.guestGroup === 'string' ? value.guestGroup : ''
  if (!guestName || guestName.length > 160 || phone.length > 40 || telegramUsername.length > 64 ||
    (telegramUsername && !/^[A-Za-z0-9_]{5,64}$/.test(telegramUsername)) || (guestGroup && !groups.has(guestGroup))) return null
  return { guestName, phone: phone || null, telegramUsername: telegramUsername || null, guestGroup: guestGroup || null }
}

function publicUrl(token: string, request: Request) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` :
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : process.env.V0_RUNTIME_URL) ??
    (process.env.NODE_ENV === 'development' ? new URL(request.url).origin : wedding.siteUrl)
  return new URL(`/invitation/${encodeURIComponent(token)}`, base).toString()
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!requestIsSameOrigin(request)) return jsonError('Request rejected.', 403)
  if (!await getAdminSession(request.headers)) return jsonError('Unauthorized.', 401)
  const id = Number((await context.params).id)
  if (!Number.isSafeInteger(id) || id < 1) return jsonError('Invalid guest.', 400)
  let body: unknown
  try { body = await request.json() } catch { return jsonError('Invalid request.', 400) }
  const fields = guestInput(body)
  if (!fields) return jsonError('Check the guest details and try again.', 400)
  try {
    const [guest] = await db.update(guests).set(fields).where(eq(guests.id, id)).returning()
    if (!guest) return jsonError('Guest not found.', 404)
    return Response.json({ guest: { ...guest, invitationUrl: publicUrl(guest.token, request) } })
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') return jsonError('A guest with this name and phone number already exists.', 409)
    console.error('Guest update failed', error)
    return jsonError('Unable to update this guest.', 500)
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!requestIsSameOrigin(request)) return jsonError('Request rejected.', 403)
  if (!await getAdminSession(request.headers)) return jsonError('Unauthorized.', 401)
  const id = Number((await context.params).id)
  if (!Number.isSafeInteger(id) || id < 1) return jsonError('Invalid guest.', 400)
  const [deleted] = await db.delete(guests).where(eq(guests.id, id)).returning({ id: guests.id })
  if (!deleted) return jsonError('Guest not found.', 404)
  return Response.json({ deleted: true })
}
