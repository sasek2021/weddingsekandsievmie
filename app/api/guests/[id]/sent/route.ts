import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { guests } from '@/lib/db/schema'
import { getAdminSession, jsonError, requestIsSameOrigin } from '@/lib/admin'
import { wedding } from '@/src/data/wedding'

function publicUrl(token: string, request: Request) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` :
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : process.env.V0_RUNTIME_URL) ??
    (process.env.NODE_ENV === 'development' ? new URL(request.url).origin : wedding.siteUrl)
  return new URL(`/invitation/${encodeURIComponent(token)}`, base).toString()
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!requestIsSameOrigin(request)) return jsonError('Request rejected.', 403)
  if (!await getAdminSession(request.headers)) return jsonError('Unauthorized.', 401)
  const id = Number((await context.params).id)
  if (!Number.isSafeInteger(id) || id < 1) return jsonError('Invalid guest.', 400)
  let body: unknown
  try { body = await request.json() } catch { return jsonError('Invalid request.', 400) }
  if (!body || typeof body !== 'object' || !('confirmed' in body) || body.confirmed !== true) {
    return jsonError('Confirm that the invitation was shared.', 400)
  }
  const [guest] = await db.update(guests).set({ status: 'sent', sentAt: new Date() }).where(eq(guests.id, id)).returning()
  if (!guest) return jsonError('Guest not found.', 404)
  return Response.json({ guest: { ...guest, invitationUrl: publicUrl(guest.token, request) } })
}
