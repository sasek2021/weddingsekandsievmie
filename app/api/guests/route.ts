import { randomBytes } from 'node:crypto'
import { and, desc, eq, ilike, sql } from 'drizzle-orm'
import { guests } from '@/lib/db/schema'
import { db } from '@/lib/db'
import { getAdminSession, jsonError, requestIsSameOrigin } from '@/lib/admin'
import { wedding } from '@/src/data/wedding'

const groups = new Set(['Family', 'Friends', 'Colleagues'])
const statuses = new Set(['pending', 'sent'])

type GuestInput = { guestName: string; phone: string | null; telegramUsername: string | null; guestGroup: string | null }

function validateGuest(body: unknown): GuestInput | null {
  if (!body || typeof body !== 'object') return null
  const data = body as Record<string, unknown>
  const guestName = typeof data.guestName === 'string' ? data.guestName.trim() : ''
  const phone = typeof data.phone === 'string' ? data.phone.trim() : ''
  const telegramUsername = typeof data.telegramUsername === 'string' ? data.telegramUsername.trim().replace(/^@/, '') : ''
  const guestGroup = typeof data.guestGroup === 'string' ? data.guestGroup : ''
  if (!guestName || guestName.length > 160 || phone.length > 40 || telegramUsername.length > 64 ||
    (telegramUsername && !/^[A-Za-z0-9_]{5,64}$/.test(telegramUsername)) || (guestGroup && !groups.has(guestGroup))) return null
  return { guestName, phone: phone || null, telegramUsername: telegramUsername || null, guestGroup: guestGroup || null }
}

function invitationUrl(token: string, request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` :
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : process.env.V0_RUNTIME_URL)
  const base = configured || (process.env.NODE_ENV === 'development' ? new URL(request.url).origin : wedding.siteUrl)
  return new URL(`/invitation/${encodeURIComponent(token)}`, base).toString()
}

export async function GET(request: Request) {
  if (!await getAdminSession(request.headers)) return jsonError('Unauthorized.', 401)
  const search = new URL(request.url).searchParams
  const term = search.get('search')?.trim().slice(0, 160) ?? ''
  const status = search.get('status') ?? 'all'
  if (status !== 'all' && !statuses.has(status)) return jsonError('Invalid status filter.', 400)
  const filters = [
    ...(term ? [ilike(guests.guestName, `%${term.replace(/[\\%_]/g, '\\$&')}%`)] : []),
    ...(status !== 'all' ? [eq(guests.status, status)] : []),
  ]
  const rows = await db.select().from(guests).where(filters.length ? and(...filters) : undefined).orderBy(desc(guests.createdAt))
  const [counts] = await db.select({
    total: sql<number>`count(*)::int`,
    sent: sql<number>`count(*) filter (where ${guests.status} = 'sent')::int`,
    pending: sql<number>`count(*) filter (where ${guests.status} = 'pending')::int`,
  }).from(guests)
  return Response.json({
    guests: rows.map(({ token, ...guest }) => ({ ...guest, invitationUrl: invitationUrl(token, request) })),
    stats: counts,
  })
}

export async function POST(request: Request) {
  if (!requestIsSameOrigin(request)) return jsonError('Request rejected.', 403)
  if (!await getAdminSession(request.headers)) return jsonError('Unauthorized.', 401)
  let body: unknown
  try { body = await request.json() } catch { return jsonError('Invalid request.', 400) }
  const guest = validateGuest(body)
  if (!guest) return jsonError('Check the guest details and try again.', 400)
  try {
    const [created] = await db.insert(guests).values({ ...guest, token: randomBytes(32).toString('base64url') }).returning()
    return Response.json({ guest: { ...created, invitationUrl: invitationUrl(created.token, request) } }, { status: 201 })
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') return jsonError('A guest with this name and phone number already exists.', 409)
    console.error('Guest create failed', error)
    return jsonError('Unable to save this guest.', 500)
  }
}
