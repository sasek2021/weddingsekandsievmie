import { headers } from 'next/headers'
import { auth } from '@/lib/auth'

export async function getAdminSession(requestHeaders?: Headers) {
  const currentHeaders = requestHeaders ?? await headers()
  const session = await auth.api.getSession({ headers: currentHeaders })
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (!session?.user || !adminEmail || session.user.email.toLowerCase() !== adminEmail) return null
  return session
}

export function requestIsSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const requestHost = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !requestHost) return false
  try {
    return new URL(origin).host.toLowerCase() === requestHost.toLowerCase()
  } catch {
    return false
  }
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status })
}
