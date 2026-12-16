'use client'

import { useMemo, useRef, useState, type FormEvent } from 'react'
import useSWR from 'swr'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

type GuestGroup = 'Family' | 'Friends' | 'Colleagues'
type Guest = {
  id: number
  guestName: string
  phone: string | null
  telegramUsername: string | null
  guestGroup: GuestGroup | null
  status: 'pending' | 'sent'
  createdAt: string
  sentAt: string | null
  invitationUrl: string
}
type GuestData = { guests: Guest[]; stats: { total: number; sent: number; pending: number } }
type GuestDraft = { guestName: string; phone: string; telegramUsername: string; guestGroup: GuestGroup | '' }

const blankGuest: GuestDraft = { guestName: '', phone: '', telegramUsername: '', guestGroup: '' }
const fetcher = async (url: string): Promise<GuestData> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Unable to load guest list')
  return response.json()
}

function parseCsv(text: string) {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (character === '"' && quoted && text[index + 1] === '"') { cell += '"'; index++ }
    else if (character === '"') quoted = !quoted
    else if (character === ',' && !quoted) { row.push(cell.trim()); cell = '' }
    else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index++
      row.push(cell.trim()); rows.push(row); row = []; cell = ''
    } else cell += character
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row) }
  if (!rows.length) return []
  const header = rows.shift()!.map((value) => value.trim().toLowerCase().replace(/[\s-]+/g, '_'))
  const nameIndex = header.findIndex((value) => ['guest_name', 'name'].includes(value))
  if (nameIndex < 0) throw new Error('CSV must include a guest_name or name column.')
  const indexOf = (names: string[]) => header.findIndex((value) => names.includes(value))
  const phoneIndex = indexOf(['phone', 'phone_number', 'telephone'])
  const telegramIndex = indexOf(['telegram_username', 'telegram'])
  const groupIndex = indexOf(['guest_group', 'group'])
  return rows.filter((values) => values.some(Boolean)).map((values) => ({
    guestName: values[nameIndex] ?? '',
    phone: phoneIndex >= 0 ? values[phoneIndex] ?? '' : '',
    telegramUsername: telegramIndex >= 0 ? values[telegramIndex] ?? '' : '',
    guestGroup: groupIndex >= 0 ? values[groupIndex] ?? '' : '',
  }))
}

async function sendJson(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.')
  return result
}

function GuestModal({ guest, onClose, onSave }: {
  guest: Guest | null
  onClose: () => void
  onSave: (draft: GuestDraft) => Promise<void>
}) {
  const [draft, setDraft] = useState<GuestDraft>(guest ? {
    guestName: guest.guestName,
    phone: guest.phone ?? '',
    telegramUsername: guest.telegramUsername ?? '',
    guestGroup: guest.guestGroup ?? '',
  } : blankGuest)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try { await onSave(draft); onClose() }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to save guest.') }
    finally { setBusy(false) }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="guest-modal" role="dialog" aria-modal="true" aria-labelledby="guest-modal-title">
        <div className="modal-heading">
          <div><p className="admin-eyebrow">GUEST DETAILS · ព័ត៌មានភ្ញៀវ</p><h2 id="guest-modal-title">{guest ? 'Edit guest' : 'Add a guest'}</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <form className="guest-form" onSubmit={submit}>
          <label htmlFor="guest-name">Guest name <span>ឈ្មោះភ្ញៀវ</span></label>
          <input id="guest-name" autoFocus required maxLength={160} value={draft.guestName} onChange={(event) => setDraft({ ...draft, guestName: event.target.value })} />
          <div className="form-row">
            <div><label htmlFor="guest-phone">Phone number</label><input id="guest-phone" type="tel" maxLength={40} value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></div>
            <div><label htmlFor="guest-group">Guest group</label><select id="guest-group" value={draft.guestGroup} onChange={(event) => setDraft({ ...draft, guestGroup: event.target.value as GuestDraft['guestGroup'] })}><option value="">Choose group</option><option value="Family">Family · គ្រួសារ</option><option value="Friends">Friends · មិត្តភក្តិ</option><option value="Colleagues">Colleagues · មិត្តរួមការងារ</option></select></div>
          </div>
          <label htmlFor="guest-telegram">Telegram username <span>Optional · មិនបាច់ក៏បាន</span></label>
          <div className="telegram-input"><span>@</span><input id="guest-telegram" maxLength={64} value={draft.telegramUsername} onChange={(event) => setDraft({ ...draft, telegramUsername: event.target.value.replace(/^@/, '') })} placeholder="username" /></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button className="admin-secondary" type="button" onClick={onClose}>Cancel</button><button className="admin-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : guest ? 'Save changes' : 'Add guest'}</button></div>
        </form>
      </section>
    </div>
  )
}

function ShareModal({ guest, onClose, onCopied, onConfirmed, busy }: {
  guest: Guest
  onClose: () => void
  onCopied: () => void
  onConfirmed: () => void
  busy: boolean
}) {
  const [confirming, setConfirming] = useState(false)
  const message = `សួស្តី ${guest.guestName} ❤️\n\nយើងខ្ញុំសូមគោរពអញ្ជើញលោក/លោកស្រី ចូលរួមក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។\n\nសូមចុចតំណភ្ជាប់ខាងក្រោម ដើម្បីទស្សនាធៀបអញ្ជើញ។\n\nដោយក្តីគោរព និងស្រឡាញ់ ❤️`
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(guest.invitationUrl)}&text=${encodeURIComponent(message)}`

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: `Wedding invitation for ${guest.guestName}`, text: message, url: guest.invitationUrl }); setConfirming(true) }
      catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) onCopied() }
    } else onCopied()
  }

  if (confirming) return (
    <div className="modal-backdrop"><section className="guest-modal confirm-modal" role="dialog" aria-modal="true" aria-labelledby="sent-modal-title">
      <p className="admin-eyebrow">DELIVERY CONFIRMATION</p><h2 id="sent-modal-title">Was the invitation sent?</h2>
      <p className="modal-copy">Confirm only after you have shared the invitation with {guest.guestName}. This records it as sent.</p>
      <div className="modal-actions"><button className="admin-secondary" type="button" onClick={() => setConfirming(false)}>Not yet</button><button className="admin-primary" type="button" disabled={busy} onClick={onConfirmed}>{busy ? 'Saving…' : 'Yes, mark as sent'}</button></div>
    </section></div>
  )

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="guest-modal share-modal" role="dialog" aria-modal="true" aria-labelledby="share-modal-title">
        <div className="modal-heading"><div><p className="admin-eyebrow">PERSONAL INVITATION</p><h2 id="share-modal-title">Send to {guest.guestName}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">×</button></div>
        <p className="modal-copy">A unique invitation link is ready. Copying by itself will leave the invitation as pending.</p>
        <div className="invitation-link"><span>{guest.invitationUrl}</span><button className="text-action" type="button" onClick={onCopied}>Copy link</button></div>
        <div className="share-options">
          <a className="admin-primary" href={telegramUrl} target="_blank" rel="noreferrer" onClick={() => setConfirming(true)}>Open Telegram</a>
          <button className="admin-secondary" type="button" onClick={share} aria-describedby="messenger-share-note">Choose Messenger</button>
          <button className="admin-secondary" type="button" onClick={() => setConfirming(true)}>I sent it</button>
        </div>
        <p className="share-note" id="messenger-share-note">Telegram opens directly. Choose Messenger from your device&apos;s share options when available; otherwise, copy the link and paste it into Messenger.</p>
      </section>
    </div>
  )
}

export function GuestDashboard({ adminName }: { adminName: string }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [modalGuest, setModalGuest] = useState<Guest | null | undefined>(undefined)
  const [shareGuest, setShareGuest] = useState<Guest | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleteGuest, setDeleteGuest] = useState<Guest | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const key = useMemo(() => `/api/guests?search=${encodeURIComponent(search)}&status=${status}`, [search, status])
  const { data, error, isLoading, mutate } = useSWR<GuestData>(key, fetcher)

  async function saveGuest(draft: GuestDraft) {
    const payload = { ...draft, guestName: draft.guestName.trim(), phone: draft.phone.trim(), telegramUsername: draft.telegramUsername.trim() }
    if (modalGuest) await sendJson(`/api/guests/${modalGuest.id}`, 'PATCH', payload)
    else await sendJson('/api/guests', 'POST', payload)
    setNotice(modalGuest ? 'Guest details updated.' : 'Guest added. A unique invitation link is ready.')
    await mutate()
  }

  async function deleteSelected() {
    if (!deleteGuest) return
    setBusy(true)
    try {
      await sendJson(`/api/guests/${deleteGuest.id}`, 'DELETE')
      setNotice(`${deleteGuest.guestName} was removed.`)
      setDeleteGuest(null)
      await mutate()
    } catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Unable to delete guest.') }
    finally { setBusy(false) }
  }

  async function copyLink(guest: Guest) {
    try {
      await navigator.clipboard.writeText(guest.invitationUrl)
      setNotice(`Invitation link copied for ${guest.guestName}. Its status remains ${guest.status}.`)
    } catch { setNotice('Clipboard access is unavailable. Select and copy the link from the share window.') }
  }

  async function confirmSent() {
    if (!shareGuest) return
    setBusy(true)
    try {
      await sendJson(`/api/guests/${shareGuest.id}/sent`, 'POST', { confirmed: true })
      setNotice(`Invitation marked as sent to ${shareGuest.guestName}.`)
      setShareGuest(null)
      await mutate()
    } catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Unable to update invitation status.') }
    finally { setBusy(false) }
  }

  async function importCsv(file?: File) {
    if (!file) return
    if (file.size > 2_000_000) { setNotice('CSV file must be smaller than 2 MB.'); return }
    try {
      const rows = parseCsv(await file.text())
      if (!rows.length) { setNotice('No guest rows found in that CSV.'); return }
      if (rows.length > 200) { setNotice('Import up to 200 guests at a time.'); return }
      let imported = 0
      let skipped = 0
      for (let offset = 0; offset < rows.length; offset += 8) {
        const results = await Promise.allSettled(rows.slice(offset, offset + 8).map((row) => sendJson('/api/guests', 'POST', row)))
        for (const result of results) {
          if (result.status === 'fulfilled') imported++
          else skipped++
        }
      }
      setNotice(`Imported ${imported} guest${imported === 1 ? '' : 's'}${skipped ? `; ${skipped} row${skipped === 1 ? '' : 's'} skipped` : ''}.`)
      await mutate()
    } catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Unable to import CSV.') }
    finally { if (fileInput.current) fileInput.current.value = '' }
  }

  async function signOut() {
    await authClient.signOut()
    router.replace('/admin/sign-in')
    router.refresh()
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin/guests"><span className="brand-seal">S</span><span><strong>SAKADA</strong><small>WEDDING OFFICE</small></span></a>
        <div className="sidebar-rule" />
        <p className="sidebar-label">MANAGEMENT</p>
        <a className="sidebar-link active" href="/admin/guests"><span aria-hidden="true">◇</span> Guests <span className="sidebar-khmer">ភ្ញៀវ</span></a>
        <a className="sidebar-link" href="/" target="_blank" rel="noreferrer"><span aria-hidden="true">↗</span> Invitation <span className="sidebar-khmer">បើកគេហទំព័រ</span></a>
        <div className="sidebar-bottom"><p>SEK & SIEVMIE</p><span>8 JANUARY 2027 · PREY VENG</span><button type="button" onClick={signOut}>Sign out <span aria-hidden="true">↗</span></button></div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar"><div className="breadcrumb">Wedding office <span>/</span> <strong>Guests</strong></div><div className="admin-user"><span className="admin-avatar">{adminName.slice(0, 1).toUpperCase()}</span><span><strong>{adminName}</strong><small>Administrator</small></span></div></header>
        <div className="dashboard-content">
          <div className="page-heading"><div><p className="admin-eyebrow">THE WEDDING · 08 JANUARY 2027</p><h1>Guest list <span>បញ្ជីភ្ញៀវ</span></h1><p className="page-description">Keep every invitation personal, thoughtful, and accounted for.</p></div><button className="admin-primary add-guest-button" type="button" onClick={() => setModalGuest(null)}>＋ <span>Add guest</span></button></div>

          <div className="stats-grid" aria-label="Invitation statistics">
            <article className="stat-card stat-total"><span className="stat-label">TOTAL GUESTS <span>ភ្ញៀវសរុប</span></span><strong>{data?.stats.total ?? '—'}</strong><span className="stat-foot">On your guest list</span></article>
            <article className="stat-card"><span className="stat-label">SENT <span>បានផ្ញើ</span></span><strong>{data?.stats.sent ?? '—'}</strong><span className="stat-foot"><i className="status-dot sent-dot" /> Invitations confirmed</span></article>
            <article className="stat-card"><span className="stat-label">PENDING <span>កំពុងរង់ចាំ</span></span><strong>{data?.stats.pending ?? '—'}</strong><span className="stat-foot"><i className="status-dot pending-dot" /> Still to be shared</span></article>
          </div>

          <section className="guest-panel" aria-labelledby="guest-table-title">
            <div className="panel-heading"><div><h2 id="guest-table-title">Your guests</h2><p>Personal links are private to each invitation.</p></div><div className="table-tools"><label className="search-field"><span aria-hidden="true">⌕</span><span className="sr-only">Search guests by name</span><input type="search" placeholder="Search by name…" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="filter-field"><span className="sr-only">Filter by invitation status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All status</option><option value="pending">Pending</option><option value="sent">Sent</option></select></label><input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={(event) => void importCsv(event.target.files?.[0])} /><button className="admin-secondary import-button" type="button" onClick={() => fileInput.current?.click()}>↑ <span>Import CSV</span></button></div></div>

            {notice && <div className="notice" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button></div>}
            {error && <div className="table-state error-state" role="alert">We couldn&apos;t load the guest list. Refresh the page to try again.</div>}
            {isLoading && !data ? <div className="table-state">Loading guests…</div> : data && data.guests.length ? (
              <div className="table-scroll"><table><thead><tr><th>GUEST</th><th>GROUP</th><th>CONTACT</th><th>INVITATION</th><th className="actions-heading">ACTIONS</th></tr></thead><tbody>
                {data.guests.map((guest) => <tr key={guest.id}>
                  <td><div className="guest-cell"><span className="guest-monogram">{guest.guestName.trim().slice(0, 1)}</span><span><strong>{guest.guestName}</strong><small>Added {new Date(guest.createdAt).toLocaleDateString()}</small></span></div></td>
                  <td><span className={`group-tag ${guest.guestGroup ? `group-${guest.guestGroup.toLowerCase()}` : ''}`}>{guest.guestGroup || 'Unassigned'}</span></td>
                  <td className="contact-cell">{guest.phone && <span>{guest.phone}</span>}{guest.telegramUsername && <small>@{guest.telegramUsername}</small>}{!guest.phone && !guest.telegramUsername && <span className="contact-empty">Not provided</span>}</td>
                  <td><span className={`invitation-status ${guest.status}`}><i className="status-dot" />{guest.status === 'sent' ? 'Sent' : 'Pending'}</span>{guest.sentAt && <small className="sent-date">{new Date(guest.sentAt).toLocaleDateString()}</small>}</td>
                  <td><div className="row-actions"><button className="send-action" type="button" onClick={() => setShareGuest(guest)}>Send</button><button className="icon-button row-icon" type="button" aria-label={`Edit ${guest.guestName}`} onClick={() => setModalGuest(guest)}>✎</button><button className="icon-button row-icon delete-icon" type="button" aria-label={`Delete ${guest.guestName}`} onClick={() => setDeleteGuest(guest)}>×</button></div></td>
                </tr>)}
              </tbody></table></div>
            ) : <div className="table-state empty-state"><span className="empty-seal">S</span><h3>{search || status !== 'all' ? 'No matching guests' : 'Your list begins here'}</h3><p>{search || status !== 'all' ? 'Try another name or clear the status filter.' : 'Add your first guest to create a personalized invitation link.'}</p>{!search && status === 'all' && <button className="admin-primary" type="button" onClick={() => setModalGuest(null)}>Add your first guest</button>}</div>}
            <footer className="table-footer"><span>{data?.stats.total ?? 0} guests in your list</span><span>Guest details are protected · ព័ត៌មានត្រូវបានការពារ</span></footer>
          </section>
          <p className="dashboard-footer">A personal welcome makes every celebration more meaningful.</p>
        </div>
      </section>

      {modalGuest !== undefined && <GuestModal guest={modalGuest} onClose={() => setModalGuest(undefined)} onSave={saveGuest} />}
      {shareGuest && <ShareModal guest={shareGuest} onClose={() => setShareGuest(null)} onCopied={() => void copyLink(shareGuest)} onConfirmed={() => void confirmSent()} busy={busy} />}
      {deleteGuest && <div className="modal-backdrop"><section className="guest-modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><p className="admin-eyebrow">REMOVE GUEST</p><h2 id="delete-title">Delete {deleteGuest.guestName}?</h2><p className="modal-copy">Their personalized invitation link will stop working. This cannot be undone.</p><div className="modal-actions"><button className="admin-secondary" type="button" onClick={() => setDeleteGuest(null)}>Keep guest</button><button className="admin-danger" type="button" disabled={busy} onClick={() => void deleteSelected()}>{busy ? 'Deleting…' : 'Delete guest'}</button></div></section></div>}
    </main>
  )
}
