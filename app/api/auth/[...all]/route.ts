import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'

const handlers = toNextJsHandler(auth)
export const GET = handlers.GET

export async function POST(request: Request) {
  if (new URL(request.url).pathname.includes('/sign-up/')) {
    return Response.json({ message: 'Registration is disabled.' }, { status: 403 })
  }
  return handlers.POST(request)
}
