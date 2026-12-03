import { useId } from 'react'
import { wedding } from '../data/wedding'

export function Crest({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 48" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 42c-3-8-7-13-13-17-5-3-10-4-15-2 2 8 8 13 16 14m12 5c3-8 7-13 13-17 5-3 10-4 15-2-2 8-8 13-16 14" />
        <path d="M40 37C29 29 26 17 29 10c7 3 11 11 11 19 0-8 4-16 11-19 3 7 0 19-11 27Z" />
        <path d="M40 17c-4-4-4-9 0-14 4 5 4 10 0 14ZM40 43c-10 3-16 2-23-1-6-3-11-8-13-15 6 4 10 5 16 5m20 11c10 3 16 2 23-1 6-3 11-8 13-15-6 4-10 5-16 5" />
        <path d="M40 41v5M31 24c3 3 5 6 6 9m12-9c-3 3-5 6-6 9" />
      </g>
      <circle cx="20" cy="16" r="1.25" fill="currentColor" />
      <circle cx="60" cy="16" r="1.25" fill="currentColor" />
    </svg>
  )
}

export function Corner({ reverse = false, className }: { reverse?: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 108 74" fill="none" aria-hidden="true">
      <g transform={reverse ? 'translate(108 0) scale(-1 1)' : undefined} stroke="currentColor" strokeWidth=".75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 72V13C2 7 7 2 13 2h93M7 55V18C7 11 11 7 18 7h53" />
        <path d="M8 48c0-24 20-37 41-33-8 6-15 7-22 6 6 2 8 7 7 11-8 0-15-4-17-8 1 8-2 14-9 18m16-21c10-8 22-12 36-10-4 5-9 8-15 8m-26 8c-3 2-5 5-6 8M8 15c4 0 7 4 6 7-4 0-6-4-6-7Z" />
        <path d="M53 10h24m6 0h8M11 50v7" />
        <circle cx="96" cy="10" r=".9" fill="currentColor" />
      </g>
    </svg>
  )
}

export function Thread({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 150 19" fill="none" aria-hidden="true">
      <path d="M1 9.5h49c9 0 13-6 21-6m78 6h-49c-9 0-13 6-21 6" stroke="currentColor" strokeWidth=".7" strokeLinecap="round" />
      <path d="m75 5 4.5 4.5L75 14l-4.5-4.5L75 5Z" stroke="currentColor" strokeWidth=".9" />
      <circle cx="63" cy="10" r="1" fill="currentColor" />
      <circle cx="87" cy="9" r="1" fill="currentColor" />
    </svg>
  )
}

export function NameMark({ variant }: { variant: 'header' | 'flap' | 'card' | 'cover' }) {
  const id = useId()
  const { groom, bride } = wedding

  if (variant === 'header') {
    return (
      <span className="header-mark">
        <Crest />
        <span>{groom.shortName} <i>និង</i> {bride.shortName}</span>
      </span>
    )
  }

  return (
    <div className={`name-mark name-mark--${variant}`}>
      <Crest className="name-crest" />
      <div className="name-lockup">
        <span className="name-first foil">{groom.shortName}</span>
        <svg className="name-flourish" viewBox="0 0 84 56" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="84" y2="56" gradientUnits="userSpaceOnUse">
              <stop stopColor="#9b6e32" /><stop offset=".48" stopColor="#f7e0aa" /><stop offset="1" stopColor="#a77a38" />
            </linearGradient>
          </defs>
          <path className="name-thread" d="M2 34c13 7 22 6 31 1m18-6c8 0 15 7 31 4" pathLength={1} stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round" />
          <path className="name-heart" d="M42 39c-3-3-9-6-9-11 0-5 6-6 9-2 3-4 9-3 9 2 0 5-6 8-9 11Z" fill="currentColor" />
          <path className="name-butterfly" d="M64 14c-7-7-5-12-2-12 4-1 6 5 7 10 1-6 4-8 6-7 3 2 0 7-4 10 5-1 8 1 6 3-2 2-5 0-8-2-2 4-5 5-7 4-2-2-1-4 2-6Zm5-1v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="name-second foil">{bride.shortName}</span>
      </div>
    </div>
  )
}
