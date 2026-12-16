import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin'
import { AdminSignInForm } from './AdminSignInForm'

export const metadata = { robots: { index: false, follow: false } }

export default async function AdminSignInPage() {
  if (await getAdminSession()) redirect('/admin/guests')
  return <AdminSignInForm />
}
