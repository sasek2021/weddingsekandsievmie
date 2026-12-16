import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { InvitationShell } from '@/app/invitation-shell'
import { db } from '@/lib/db'
import { guests } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false, follow: false } }

export default async function GuestInvitation({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[A-Za-z0-9_-]{40,50}$/.test(token)) notFound()
  const [guest] = await db.select({ name: guests.guestName }).from(guests).where(eq(guests.token, token)).limit(1)
  if (!guest) notFound()
  return <InvitationShell guestName={guest.name} />
}
