'use client'

import dynamic from 'next/dynamic'

const Invitation = dynamic(() => import('@/src/App'), { ssr: false })

export function InvitationShell({ guestName }: { guestName?: string }) {
  return <Invitation guestName={guestName} />
}
