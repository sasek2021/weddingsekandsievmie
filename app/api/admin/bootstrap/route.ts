import { timingSafeEqual } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { jsonError, requestIsSameOrigin } from '@/lib/admin'

function secureEqual(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(request: Request) {
  if (!requestIsSameOrigin(request)) return jsonError('Request rejected.', 403)
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const configuredPassword = process.env.ADMIN_PASSWORD
  if (!configuredEmail || !configuredPassword || configuredPassword.length < 8) {
    return jsonError('Admin credentials are not configured correctly.', 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonError('Invalid request.', 400)
  }
  if (!body || typeof body !== 'object' || !('email' in body) || !('password' in body) ||
    typeof body.email !== 'string' || typeof body.password !== 'string') {
    return jsonError('Invalid credentials.', 401)
  }
  const email = body.email.trim().toLowerCase()
  if (!secureEqual(email, configuredEmail) || !secureEqual(body.password, configuredPassword)) {
    return jsonError('Invalid credentials.', 401)
  }

  const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, configuredEmail)).limit(1)
  if (existing.length) return Response.json({ ready: true })

  try {
    await auth.api.signUpEmail({
      body: { email: configuredEmail, password: configuredPassword, name: 'Wedding Administrator' },
      headers: request.headers,
    })
    return Response.json({ ready: true }, { status: 201 })
  } catch (error) {
    console.error('Admin bootstrap failed', error)
    return jsonError('Unable to initialize the admin account.', 500)
  }
}
