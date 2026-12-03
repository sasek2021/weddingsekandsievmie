import type { RitualMotif } from '../data/wedding'

const paths: Record<RitualMotif, readonly string[]> = {
  // The sampeah greeting, with joined palms and two cuffs.
  welcome: [
    'M12 3c.8 0 1.3.5 1.6 1.4l2.2 6.6c.4 1.3 1.3 2.6 2.4 3.4l2.4 1.8-2.8 4.6-4-2.5a4 4 0 0 1-1.8-2.9 4 4 0 0 1-1.8 2.9l-4 2.5-2.8-4.6 2.4-1.8c1.1-.8 2-2.1 2.4-3.4l2.2-6.6C10.7 3.5 11.2 3 12 3Z',
    'M12 3.6v11.8M6.1 14.6l2.8 4.5m9-4.5-2.8 4.5',
  ],
  offering: [
    'M3 13h18m-16.2 0c1.2 3 3.6 4.5 7.2 4.5s6-1.5 7.2-4.5M12 17.5V21m-4 0h8',
    'M5.2 13a3.4 3.4 0 0 1 6.8 0 3.4 3.4 0 0 1 6.8 0M8.8 9.6a3.2 3.2 0 0 1 6.4 0M12 6.4c.3-1.4 1.2-2.2 2.6-2.6',
  ],
  blessing: [
    'M12 18c-2.8-1.8-4.2-4.5-4.2-7.1 0-2.8 1.6-5.4 4.2-7.9 2.6 2.5 4.2 5.1 4.2 7.9 0 2.6-1.4 5.3-4.2 7.1Z',
    'M8 12a10 10 0 0 0-5.4-1.7c.7 5.5 4.4 8.5 9.4 7.7 5 .8 8.7-2.2 9.4-7.7A10 10 0 0 0 16 12M8.5 21h7',
  ],
  procession: [
    'M12 3v2M3 12c1.1-4 4.7-7 9-7s7.9 3 9 7c-1.5-1-3-1-4.5 0-1.5-1-3-1-4.5 0-1.5-1-3-1-4.5 0C6 11 4.5 11 3 12Z',
    'M7.5 12c.8-3.4 2.4-5.6 4.5-7 2.1 1.4 3.7 3.6 4.5 7M12 12v9m-3 0h6',
  ],
  haircut: [
    'M9.5 7.2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 9.6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    'm9.1 8.7 11.4 11M9.1 15.3l11.4-11',
  ],
  candle: [
    'M12 8.7c-1.8 0-2.9-1.4-2.3-3 .4-1 1.5-1.8 2.3-3.3.8 1.5 1.9 2.3 2.3 3.3.6 1.6-.5 3-2.3 3Zm0 0v2.5M8.8 17.8v-6.6h6.4v6.6',
    'M5.2 17.8h13.6L17 20H7l-1.8-2.2ZM4.5 7.5a7 7 0 0 0 .7 6.2m14.3-6.2a7 7 0 0 1-.7 6.2',
  ],
  // A loop of blessing thread tied around the wrist.
  knot: [
    'M3 12h6m5.8-1 4-1.6a1.7 1.7 0 0 1 1.3 3.1l-1.8.8h1.6a1.6 1.6 0 0 1 .6 3.1l-5.7 2.2c-.9.4-1.9.6-2.9.6H3',
    'M10 12.1c-3.2-1-4.2-4.5-2.3-5.1 1.8-.6 3.6 2 3.9 4.1m1.3.2c.6-2.4 3-4.1 4.1-3 .9.9-.1 3.2-2.9 4.1M12 11a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Zm-.5 3.1c-.2 2-.2 3.6.4 5.1m1-5.3c1.4 2 1.8 4.2 1.5 6.7',
  ],
  meal: [
    'M4.5 16a7.5 7.5 0 0 1 15 0M2.8 16h18.4l-1.4 3H4.2L2.8 16ZM12 8.5V6.2m-1.5 0h3',
    'M7.8 13.5a4.9 4.9 0 0 1 2.6-2.2',
  ],
}

const diamond = ['m12 5 7 7-7 7-7-7 7-7Z']

export function RitualIcon({ motif }: { motif?: RitualMotif }) {
  return (
    <span className="ritual-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {(motif ? paths[motif] : diamond).map((path) => <path key={path} d={path} pathLength={1} />)}
      </svg>
    </span>
  )
}
