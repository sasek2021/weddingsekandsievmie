import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin'
import { GuestDashboard } from './GuestDashboard'

export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false, follow: false } }

export default async function GuestsAdminPage() {
  const session = await getAdminSession()
  if (!session) redirect('/admin/sign-in')
  return <GuestDashboard adminName={session.user.name} />
}
