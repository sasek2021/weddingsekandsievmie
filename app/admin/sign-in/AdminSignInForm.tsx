'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function AdminSignInForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const setup = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!setup.ok && setup.status !== 409) throw new Error('Admin setup failed')
      const result = await authClient.signIn.email({ email, password })
      if (result.error) throw new Error('Sign in failed')
      router.replace('/admin/guests')
      router.refresh()
    } catch {
      setError('សូមពិនិត្យអ៊ីមែល ឬពាក្យសម្ងាត់ ហើយព្យាយាមម្ដងទៀត។ Check your admin email and password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-signin-page">
      <div className="signin-card">
        <a className="signin-back" href="/" aria-label="Back to invitation">← <span>Wedding invitation</span></a>
        <p className="admin-eyebrow">SAKADA · GUEST OFFICE</p>
        <h1>ភ្ញៀវកិត្តិយស</h1>
        <p className="signin-subtitle">Sign in to manage your wedding invitations.</p>
        <form onSubmit={submit} className="signin-form">
          <label htmlFor="admin-email">Email address</label>
          <input id="admin-email" autoComplete="username" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" autoComplete="current-password" type="password" required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="admin-primary signin-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in · ចូលប្រព័ន្ធ'}</button>
        </form>
        <p className="signin-footnote">Administrator access only · សម្រាប់អ្នកគ្រប់គ្រង</p>
      </div>
    </main>
  )
}
