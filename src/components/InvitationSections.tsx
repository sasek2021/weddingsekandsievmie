import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Corner, Crest, NameMark, Thread } from './Decorations'
import { RitualIcon } from './RitualIcon'
import { createInvitationScroll } from '../animation/invitationScroll'
import { copy } from '../data/i18n'
import type { GalleryPhoto } from '../data/gallery'
import { wedding } from '../data/wedding'
import { khmerDateParts, khmerNumber, khmerWeddingDate, mainDateInCambodia } from '../data/weddingDates'
import './InvitationSections.css'

gsap.registerPlugin(ScrollTrigger)

function Couple() {
  const { invitationPhoto } = wedding.media

  return (
    <section className="section care-paper formal-section" id="invitation-details" aria-labelledby="formal-title">
      <div className="formal-frame" aria-hidden="true">
        <Corner className="formal-corner formal-corner--top" />
        <Corner className="formal-corner formal-corner--bottom" />
      </div>
      <div className="section-inner formal-layout">
        <div className="formal-heading">
          <Crest className="section-crest" />
          <h2 className="section-title" id="formal-title">
            <span>{copy.formalTitleLines[0]}</span>{' '}<span>{copy.formalTitleLines[1]}</span>
          </h2>
        </div>
        <figure className="formal-photo">
          <div className="formal-arch">
            <img src={invitationPhoto.src} alt={copy.portrait} width={invitationPhoto.width} height={invitationPhoto.height} loading="lazy" decoding="async" />
          </div>
          <figcaption><time dateTime={wedding.mainDate}>{khmerWeddingDate}</time></figcaption>
        </figure>
        <div className="formal-copy">
          <p className="formal-invitation">{copy.formalInvitation}</p>
          <Thread className="section-thread" />
          <div className="couple-names">
            {([{ person: wedding.groom, label: copy.groom, parents: copy.groomParents },
              { person: wedding.bride, label: copy.bride, parents: copy.brideParents }]).map(({ person, label, parents }) => (
              <div key={label}>
                <p>{label}</p>
                <h3>{person.name}</h3>
                {person.parents && <p className="parents"><strong>{parents}</strong><br />លោក {person.parents.father}<br />និងលោកស្រី {person.parents.mother}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const timerLabels = [copy.days, copy.hours, copy.minutes, copy.seconds]
const remainingSeconds = () => Math.max(0, Math.ceil((mainDateInCambodia - Date.now()) / 1000))

function Countdown() {
  const panel = useRef<HTMLElement>(null)
  const [remaining, setRemaining] = useState(remainingSeconds)
  const values = [Math.floor(remaining / 86_400), Math.floor(remaining / 3_600) % 24, Math.floor(remaining / 60) % 60, remaining % 60]

  useEffect(() => {
    const element = panel.current
    if (!element) return
    let timer: number | undefined
    const tick = () => {
      const next = remainingSeconds()
      setRemaining(next)
      if (next === 0) window.clearInterval(timer)
      return next
    }
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer)
      if (entry.isIntersecting && tick() > 0) timer = window.setInterval(tick, 1000)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [])

  return (
    <section className="section countdown-panel" id="countdown" ref={panel} aria-labelledby="countdown-title">
      <p className="blessing-watermark" aria-hidden="true">{copy.countdownBlessing}</p>
      <div className="section-inner">
        <Crest className="section-crest" />
        <h2 className="section-title foil" id="countdown-title">{copy.countdown}</h2>
        <div className="countdown-grid">
          {timerLabels.map((label, index) => (
            <div key={label}>
              <strong>{khmerNumber(values[index], index > 0)}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="countdown-date"><time dateTime={wedding.mainDate}>{khmerWeddingDate}</time></p>
      </div>
    </section>
  )
}

function Programme() {
  const section = useRef<HTMLElement>(null)
  const untimed = wedding.programme.some(({ rituals }) => rituals.some(({ time }) => !time))

  useEffect(() => {
    if (!section.current) return
    const media = gsap.matchMedia(section.current)
    media.add('(prefers-reduced-motion: no-preference)', (context) => {
      for (const ritual of context.selector?.('.ritual:not(:last-child)') ?? []) {
        gsap.fromTo(ritual, { '--thread-progress': 0 }, {
          '--thread-progress': 1, ease: 'none',
          scrollTrigger: { trigger: ritual, start: 'top 88%', end: 'bottom 80%', scrub: true },
        })
      }
      for (const icon of context.selector?.('.ritual .ritual-icon') ?? []) {
        gsap.fromTo(icon.querySelectorAll('path'), { strokeDasharray: 1, strokeDashoffset: 1 }, {
          strokeDashoffset: 0, duration: 0.55, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: icon, start: 'top 92%', once: true },
        })
      }
    })
    return () => media.revert()
  }, [])

  return (
    <section className="section care-paper programme" id="programme" ref={section} aria-labelledby="programme-title">
      <div className="section-inner">
        <Crest className="section-crest" />
        <h2 className="section-title" id="programme-title">{copy.programme}</h2>
        <nav className="day-jumps" aria-label={copy.programmeDates}>
          {wedding.programme.map(({ date, lunarDate }) => {
            const { day, month, weekday, year } = khmerDateParts(date)
            return (
              <a key={date} href={`#programme-${date}`}>
                <time dateTime={date}>{copy.weekdayLabel}{weekday} ទី{day} ខែ{month} ឆ្នាំ{year}</time>
                {lunarDate && <span>{lunarDate}</span>}
              </a>
            )
          })}
        </nav>
        <div className="programme-grid">
          {wedding.programme.map(({ date, lunarDate, title, motif, rituals }) => {
            const { day, month, weekday, year } = khmerDateParts(date)
            return (
              <article key={date} id={`programme-${date}`} className="programme-day" aria-labelledby={`day-${date}`}>
                <header className="day-head">
                  <time className="day-date" dateTime={date}>
                    <b>{day}</b>{' '}<span>{month}<span className="day-year"> {year}</span></span>
                  </time>
                  <div>
                    <p>{copy.weekdayLabel}{weekday}</p>
                    <h3 id={`day-${date}`}>{title}</h3>
                  </div>
                  <RitualIcon motif={motif} />
                </header>
                {lunarDate && <p className="day-lunar">{lunarDate}</p>}
                <ol className="ritual-list" role="list">
                  {rituals.map((ritual) => (
                    <li className="ritual" key={ritual.title}>
                      <RitualIcon motif={ritual.motif} />
                      <div>
                        {ritual.time && <time dateTime={ritual.time}>{ritual.time.replace(/\d/g, (digit) => khmerNumber(Number(digit)))}</time>}
                        <h4>{ritual.title}</h4>
                        <p>{ritual.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </article>
            )
          })}
        </div>
        {untimed && <p className="programme-note">{copy.programmePending}</p>}
      </div>
    </section>
  )
}

const galleryBreakpoints = [
  { width: 1080, weights: [1, 1.5, 1.5, 1, 1] },
  { width: 760, weights: [1, 1.3, 1.3, 1] },
  { width: 520, weights: [1, 1.25, 1] },
]
const mobileGalleryWeights = [1, 1]

function galleryWeights(width: number) {
  return galleryBreakpoints.find((breakpoint) => width >= breakpoint.width)?.weights ?? mobileGalleryWeights
}

function arrangeGallery(photos: GalleryPhoto[], weights: number[]) {
  const columns = weights.map((weight) => ({ weight, height: 0, tiles: [] as { image: GalleryPhoto; photoIndex: number }[] }))

  photos.forEach((image, photoIndex) => {
    const column = columns.reduce((shortest, candidate) => candidate.height < shortest.height ? candidate : shortest)
    column.tiles.push({ image, photoIndex })
    column.height += column.weight * image.height / image.width
  })

  return columns
}

function Gallery() {
  const { gallery: photos } = wedding.media
  const [index, setIndex] = useState<number | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [weights, setWeights] = useState(() => galleryWeights(document.documentElement.clientWidth))
  const masonry = useRef<HTMLDivElement>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const openedFrom = useRef(0)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const photo = index === null ? null : photos[index]
  const previewCount = Math.min(12, photos.length)
  const visiblePhotos = expanded ? photos : photos.slice(0, previewCount)

  useEffect(() => {
    const element = masonry.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWeights(galleryWeights(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (index !== null && !viewer.current?.open) viewer.current?.showModal()
  }, [index])

  useEffect(() => {
    if (!expanded) return
    ScrollTrigger.refresh()
    masonry.current?.querySelector<HTMLButtonElement>(`#gallery-photo-${previewCount}`)?.focus()
  }, [expanded, previewCount])

  function step(direction: number) {
    setIndex((current) => current === null ? null : (current + direction + photos.length) % photos.length)
  }

  return (
    <section className="section gallery-panel" id="gallery" aria-labelledby="gallery-title">
      <header className="gallery-header">
        <Crest className="section-crest" />
        <h2 className="section-title" id="gallery-title">{copy.gallery}</h2>
      </header>
      <div id="gallery-photos" className="gallery-masonry" ref={masonry} style={{ gridTemplateColumns: weights.map((weight) => `minmax(0, ${weight}fr)`).join(' ') }}>
        {arrangeGallery(visiblePhotos, weights).map(({ tiles }, columnIndex) => (
          <div className="gallery-column" key={columnIndex}>
            {tiles.map(({ image, photoIndex }) => (
              <button key={image.src} id={`gallery-photo-${photoIndex}`} className="gallery-photo" type="button"
                style={{ aspectRatio: image.width / image.height, flexGrow: image.height / image.width }}
                onClick={() => { openedFrom.current = photoIndex; setIndex(photoIndex) }}
                aria-haspopup="dialog" aria-label={`${copy.viewPhoto} ${khmerNumber(photoIndex + 1)} · ${image.alt}`}>
                <img src={image.thumbnail} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        ))}
      </div>
      {visiblePhotos.length < photos.length && (
        <div className="gallery-more">
          <button type="button" onClick={() => setExpanded(true)} aria-controls="gallery-photos" aria-expanded={expanded}>
            {copy.gallerySeeMore}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
          </button>
        </div>
      )}
      <dialog ref={viewer} className="gallery-dialog" aria-label={copy.gallery} onClose={() => {
        setIndex(null)
        masonry.current?.querySelector<HTMLElement>(`#gallery-photo-${openedFrom.current}`)?.focus({ preventScroll: true })
      }}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }} onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            step(event.key === 'ArrowLeft' ? -1 : 1)
          }
      }}>
        {photo && index !== null && (
          <div className="viewer-layout">
            <button type="button" className="viewer-close" onClick={() => viewer.current?.close()} aria-label={copy.closePhoto}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
            </button>
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
              onTouchStart={({ touches }) => {
                touchStart.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
              }}
              onTouchCancel={() => { touchStart.current = null }}
              onTouchEnd={({ changedTouches, touches }) => {
                const start = touchStart.current
                touchStart.current = null
                if (!start || touches.length || changedTouches.length !== 1) return
                const dx = changedTouches[0].clientX - start.x
                const dy = changedTouches[0].clientY - start.y
                if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
              }} />
            {photos.length > 1 && (
              <>
                <div className="viewer-nav">
                  <button type="button" onClick={() => step(-1)} aria-label={copy.previousPhoto}>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 5-5 5 5 5" /></svg>
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label={copy.nextPhoto}>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>
                  </button>
                </div>
                <span className="viewer-count">{khmerNumber(index + 1)} / {khmerNumber(photos.length)}</span>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  )
}

function Venue() {
  const { venue, media: { venuePhoto } } = wedding
  const location = venue.coordinates ? `${venue.coordinates.lat},${venue.coordinates.lng}` : (venue.mapQuery ?? venue.locality)
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`

  return (
    <section className="section care-paper venue-panel" id="venue" aria-labelledby="venue-title">
      <Corner className="venue-corner venue-corner--top" />
      <Corner className="venue-corner venue-corner--bottom" />
      <div className="section-inner venue-layout">
        <div className="venue-photo">
          <div className="venue-photo-crop">
            <img src={venuePhoto.src} srcSet={`${venuePhoto.thumbnail} 640w, ${venuePhoto.src} ${venuePhoto.width}w`}
              sizes="(max-width: 680px) min(100vw, 456px), min(62vw, 742px)" alt="" width={venuePhoto.width} height={venuePhoto.height}
              loading="lazy" decoding="async" />
          </div>
        </div>
        <div className="venue-copy">
          <Crest className="section-crest" />
          <h2 className="venue-label" id="venue-title">{copy.venue}</h2>
          <p className="venue-name">{venue.name}</p>
          <p className="venue-locality">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" />
              <circle cx="12" cy="10" r="2.3" />
            </svg>
            {venue.locality}
          </p>
          <Thread className="venue-thread" />
          {!venue.coordinates && <p className="venue-note">{copy.venuePending}</p>}
          <a className="venue-map-link" href={mapUrl} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 5h6v6m0-6-8 8m5 0v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h5" />
            </svg>
            {copy.maps}
          </a>
        </div>
      </div>
    </section>
  )
}

function Closing({ onReplay }: { onReplay: () => void }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const shareUrl = new URL(window.location.pathname, window.location.origin).href

  async function copyInvitation() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  async function shareInvitation() {
    try {
      await navigator.share({ title: document.title, url: shareUrl })
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'AbortError') await copyInvitation()
    }
  }

  return (
    <section className="section closing-panel" id="thanks" aria-labelledby="thanks-title">
      <div className="closing-frame" aria-hidden="true">
        <Corner className="closing-corner left" />
        <Corner className="closing-corner right" reverse />
      </div>
      <div className="section-inner">
        <h2 className="section-title foil" id="thanks-title">{copy.thanks}</h2>
        <p>{copy.thanksBody}</p>
        <Thread className="section-thread" />
        <NameMark variant="cover" />
        <div className="section-actions">
          {'share' in navigator && <button type="button" onClick={shareInvitation}>{copy.share}</button>}
          <button type="button" onClick={copyInvitation}>{copy.copyLink}</button>
        </div>
        <p className="copy-status" role="status">{copyState === 'copied' ? copy.copied : copyState === 'failed' ? copy.copyFailed : ''}</p>
        {copyState === 'failed' && <input className="share-url" aria-label={copy.copyLink} readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />}
        <button type="button" className="replay-button" onClick={onReplay}>{copy.replay}</button>
      </div>
    </section>
  )
}

export default function InvitationSections({ hero, onReplay }: { hero: RefObject<HTMLElement | null>; onReplay: () => void }) {
  const sections = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (hero.current && sections.current) return createInvitationScroll(hero.current, sections.current)
  }, [hero])

  return (
    <div className="invitation-sections" ref={sections}>
      <Couple />
      <Countdown />
      <Programme />
      <Gallery />
      <Venue />
      <Closing onReplay={onReplay} />
    </div>
  )
}
