import { useEffect, useRef, useState } from 'react'
import { Corner, Crest, NameMark, Thread } from './components/Decorations'
import { Envelope } from './components/Envelope'
import { copy } from './data/i18n'
import { portraitMobileMedia, portraitSrcSet, wedding } from './data/wedding'
import { khmerWeddingDate } from './data/weddingDates'
import './App.css'

type View = 'envelope' | 'opening' | 'cover'
type OpeningTimeline = ReturnType<typeof import('./animation/envelopeOpening').createEnvelopeOpening>
type SectionsView = typeof import('./components/InvitationSections').default

const loadOpening = () => import('./animation/envelopeOpening')

function warmOpening() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) void loadOpening().catch(() => {})
}

function Picture({ detail }: { detail: boolean }) {
  const { medium, mobile } = wedding.media.portrait
  const [portraitLayout, setPortraitLayout] = useState(() => window.matchMedia(portraitMobileMedia).matches)

  useEffect(() => {
    const query = window.matchMedia(portraitMobileMedia)
    const update = () => setPortraitLayout(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return (
    <div className="portrait">
      <div className="portrait-media">
        <img key={portraitLayout ? 'portrait' : 'wide'} src={portraitLayout ? mobile : medium}
          srcSet={portraitLayout ? undefined : portraitSrcSet} sizes={portraitLayout ? undefined : '100vw'}
          alt={detail ? copy.portrait : ''} fetchPriority="high" />
      </div>
    </div>
  )
}

function App({ guestName }: { guestName?: string } = {}) {
  const [view, setView] = useState<View>('envelope')
  const [playing, setPlaying] = useState(false)
  const [sections, setSections] = useState<SectionsView | 'unavailable' | null>(null)
  const InvitationSections = typeof sections === 'function' ? sections : null
  const intro = useRef<HTMLElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const coverTitle = useRef<HTMLHeadingElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const musicMix = useRef<{ context: AudioContext; volume: AudioParam } | null>(null)
  const opening = useRef<OpeningTimeline | null>(null)
  const openingRequest = useRef<AbortController | null>(null)
  const shouldFocusOpen = useRef(false)
  const started = useRef(false)

  useEffect(() => {
    if (view === 'cover') coverTitle.current?.focus({ preventScroll: true })
    if (view === 'envelope' && shouldFocusOpen.current) {
      shouldFocusOpen.current = false
      openButton.current?.focus({ preventScroll: true })
    }
  }, [view])

  useEffect(() => {
    if (view !== 'cover' || !InvitationSections) return
    const section = window.location.hash.slice(1)
    if (section && section !== 'top') document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
  }, [InvitationSections, view])

  useEffect(() => () => {
    openingRequest.current?.abort()
    opening.current?.kill()
    void musicMix.current?.context.close().catch(() => {})
    musicMix.current = null
  }, [])

  function showCover() {
    openingRequest.current?.abort()
    openingRequest.current = null
    opening.current = null
    setView('cover')
  }

  function skipOpening() {
    if (opening.current) opening.current.progress(1)
    else showCover()
  }

  function startMusic(fadeIn = false) {
    const track = audio.current
    if (!track || !track.paused) return

    if (fadeIn && !musicMix.current && typeof AudioContext !== 'undefined') {
      let context: AudioContext | undefined
      try {
        context = new AudioContext()
        const gain = context.createGain()
        gain.connect(context.destination)
        context.createMediaElementSource(track).connect(gain)
        musicMix.current = { context, volume: gain.gain }
      } catch {
        void context?.close().catch(() => {})
      }
    }

    const mix = musicMix.current
    if (mix) {
      const now = mix.context.currentTime
      mix.volume.cancelScheduledValues(now)
      mix.volume.setValueAtTime(fadeIn ? 0 : 1, now)
      void mix.context.resume().catch(() => {})
    }

    // Start playback in the click handler, then fade once the track can play.
    void track.play().then(() => {
      if (!fadeIn || !mix || track.paused) return
      const now = mix.context.currentTime
      mix.volume.setValueAtTime(0, now)
      mix.volume.linearRampToValueAtTime(1, now + 2.5)
    }).catch(() => {})
  }

  async function open() {
    if (view !== 'envelope' || started.current || !intro.current) return
    started.current = true
    startMusic(true)
    if (!InvitationSections) {
      import('./components/InvitationSections').then(
        ({ default: Sections }) => setSections(() => Sections),
        () => setSections('unavailable'),
      )
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showCover()
      return
    }

    const request = new AbortController()
    openingRequest.current = request
    // The animation measures the envelope before it starts.
    window.matchMedia('(orientation: portrait)').addEventListener('change', skipOpening, { once: true, signal: request.signal })
    setView('opening')
    try {
      const { createEnvelopeOpening } = await loadOpening()
      if (request.signal.aborted || !intro.current) return
      const timeline = createEnvelopeOpening(intro.current, showCover)
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      opening.current = timeline
      timeline.timeScale(memory && memory <= 2 ? 1.5 : 1).play()
    } catch {
      if (!request.signal.aborted) showCover()
    }
  }

  function replay() {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    window.scrollTo({ top: 0, behavior: 'instant' })
    started.current = false
    shouldFocusOpen.current = true
    setView('envelope')
  }

  return (
    <main>
      <div className={`invitation invitation--${view}`} id="top" ref={hero}>
        <Picture detail={view === 'cover'} />
        <div className="photo-shade" aria-hidden="true" />
        <div className="screen-frame" aria-hidden="true">
          <Corner className="screen-corner top left" />
          <Corner className="screen-corner top right" reverse />
          <span className="screen-knot left" /><span className="screen-knot right" />
        </div>

        <header className="topbar">
          {view === 'cover' ? <a href="#top"><NameMark variant="header" /></a> : <NameMark variant="header" />}
          <div className="top-actions">
            {wedding.media.music && (
              <button className="music-button" type="button" aria-label={playing ? copy.pauseMusic : copy.playMusic} aria-pressed={playing}
                onClick={() => { if (audio.current?.paused) startMusic(); else audio.current?.pause() }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 17V5l9-2v12M10 17a3 3 0 1 1-6 0c0-1.5 2-2 4-2h2m9 0a3 3 0 1 1-6 0c0-1.5 2-2 4-2h2" />
                  {!playing && <path d="M3 3l18 18" strokeWidth="2" />}
                </svg>
              </button>
            )}
            {view === 'cover' && InvitationSections && <a className="programme-shortcut" href="#programme">{copy.programme}</a>}
          </div>
        </header>
        {wedding.media.music && <audio ref={audio} src={wedding.media.music} loop preload="none"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />}

        {view !== 'cover' ? (
          <section className="intro" ref={intro} aria-labelledby="intro-title">
            <div className="intro-grid">
              <div className="intro-copy">
                <div className="intro-emblem" aria-hidden="true"><span /><Crest /><span /></div>
                <h1 id="intro-title" className="intro-title intro-khmer foil">{copy.titleLines[0]}<br />{copy.titleLines[1]}</h1>
                <Thread className="intro-thread" />
              </div>
              <Envelope opening={view === 'opening'} onOpen={open} onIntent={warmOpening} />
              <div className="intro-actions">
                <button type="button" className="open-button" onClick={open} onFocus={warmOpening} onPointerEnter={warmOpening}
                  disabled={view === 'opening'} ref={openButton}>
                  <svg viewBox="0 0 22 16" fill="none" aria-hidden="true"><rect x="1" y="1" width="20" height="14" rx="2" stroke="currentColor"/><path d="m2 3 8 6a1.7 1.7 0 0 0 2 0l8-6" stroke="currentColor" strokeLinecap="round"/></svg>
                  {copy.open}
                </button>
              </div>
              <p className="intro-location"><span aria-hidden="true" /><time dateTime={wedding.mainDate}>{khmerWeddingDate}</time><span aria-hidden="true" /></p>
            </div>
            {view === 'opening' && <button type="button" className="skip-button" onClick={skipOpening}>{copy.skip}</button>}
            <div className="transition-veil" aria-hidden="true" />
          </section>
        ) : (
          <section className="cover" aria-label={copy.cover}>
            <div className="cover-copy">
              <h1 className="cover-title foil" ref={coverTitle} tabIndex={-1}>{copy.title}</h1>
              <NameMark variant="cover" />
              <Thread className="cover-thread" />
              <div className="cover-details">
                <p className="cover-invite">{guestName ? `សូមគោរពអញ្ជើញ លោក/លោកស្រី ${guestName} ចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ។` : copy.invite}</p>
                <time className="cover-date" dateTime={wedding.mainDate}>{khmerWeddingDate}</time>
                {wedding.lunarDate && <p>{wedding.lunarDate}</p>}
              </div>
              {InvitationSections && <a className="scroll-cue" href="#invitation-details">
                {copy.scroll}<svg viewBox="0 0 14 10" fill="none" aria-hidden="true"><path d="m1 2 6 6 6-6" stroke="currentColor" strokeLinecap="round" /></svg>
              </a>}
            </div>
          </section>
        )}
      </div>
      {view === 'cover' && InvitationSections && <InvitationSections hero={hero} onReplay={replay} />}
      {view === 'cover' && sections === 'unavailable' && (
        <section className="sections-unavailable">
          <p role="status">{copy.sectionsUnavailable}</p>
          <button className="open-button" type="button" onClick={() => window.location.reload()}>{copy.reload}</button>
        </section>
      )}
    </main>
  )
}

export default App
