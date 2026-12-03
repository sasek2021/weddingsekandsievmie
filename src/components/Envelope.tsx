import { useEffect, useId, useRef, type PointerEvent } from 'react'
import { Corner, NameMark, Thread } from './Decorations'
import { WaxSeal } from './WaxSeal'
import { copy } from '../data/i18n'

const flapPath = 'M0 0H560C539 20 527 43 501 54C492 73 473 86 453 90C442 110 425 122 404 126C393 146 377 155 356 158C345 177 326 185 309 185C299 204 288 214 280 218C272 214 261 204 251 185C234 185 215 177 204 158C183 155 167 146 156 126C135 122 118 110 107 90C87 86 68 73 59 54C33 43 21 20 0 0Z'

export function Envelope({ opening, onOpen, onIntent }: {
  opening: boolean
  onOpen: () => void
  onIntent: () => void
}) {
  const id = useId()
  const clipId = `${id}-flap`
  const lineId = `${id}-line`
  const scene = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = scene.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (opening || !target || !window.matchMedia('(any-pointer: coarse)').matches) return

    let restingAngle: { beta: number; gamma: number } | undefined
    const rotation = (value: number) => `${Math.max(-3, Math.min(3, value * .18))}deg`

    function tiltWithDevice({ beta, gamma }: DeviceOrientationEvent) {
      if (!target || reduced.matches || beta == null || gamma == null) return
      restingAngle ??= { beta, gamma }
      target.style.setProperty('--tilt-x', rotation(restingAngle.beta - beta))
      target.style.setProperty('--tilt-y', rotation(gamma - restingAngle.gamma))
    }

    // Use motion readings when the browser supplies them without a permission prompt.
    window.addEventListener('deviceorientation', tiltWithDevice, { passive: true })
    return () => {
      window.removeEventListener('deviceorientation', tiltWithDevice)
      target.style.removeProperty('--tilt-x')
      target.style.removeProperty('--tilt-y')
    }
  }, [opening])

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (opening || event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = event.currentTarget
    const bounds = target.getBoundingClientRect()
    target.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 6}deg`)
    target.style.setProperty('--tilt-y', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 7}deg`)
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty('--tilt-x')
    event.currentTarget.style.removeProperty('--tilt-y')
  }

  return (
    <div className="envelope-scene" ref={scene} onPointerMove={tilt} onPointerLeave={resetTilt}>
      <svg className="svg-definitions" aria-hidden="true" width="0" height="0">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path transform="scale(.001785714 .004545455)" d={flapPath} />
          </clipPath>
          <linearGradient id={lineId} x1="40" y1="8" x2="480" y2="180" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8c693d" /><stop offset=".37" stopColor="#c1a372" />
            <stop offset=".63" stopColor="#edcf8d" /><stop offset="1" stopColor="#8b6940" />
          </linearGradient>
        </defs>
      </svg>
      <div className="envelope-float">
        <div className="envelope-stage">
          <div className="envelope-back paper" aria-hidden="true" />
          <div className="letter-position">
            <div className="letter paper" aria-hidden="true">
              <Corner className="letter-corner left" />
              <Corner className="letter-corner right" reverse />
              <p>{copy.title}</p>
              <NameMark variant="card" />
              <Thread className="letter-thread" />
            </div>
          </div>
          <div className="envelope-pocket" aria-hidden="true">
            <div className="fold fold-left paper" />
            <div className="fold fold-right paper" />
            <div className="fold fold-bottom paper" />
            <svg className="pocket-stitch" viewBox="0 0 560 350" preserveAspectRatio="none" fill="none">
              <path d="M10 338V12M550 338V12M14 339h532" stroke="currentColor" strokeWidth=".65" />
              <path d="m0 348 222-183m338 183L338 165" stroke="currentColor" strokeWidth="1.15" />
            </svg>
            <Corner className="pocket-corner left" />
            <Corner className="pocket-corner right" reverse />
          </div>
          <div className="flap-shadow" style={{ clipPath: `url(#${clipId})` }} aria-hidden="true" />
          <div className="flap-hinge" aria-hidden="true">
            <div className="flap">
              <div className="flap-face flap-front paper" style={{ clipPath: `url(#${clipId})` }}>
                <svg className="flap-foil" viewBox="0 0 560 220" preserveAspectRatio="none" fill="none">
                  <path d={flapPath} transform="translate(12 8) scale(.957 .936)" stroke={`url(#${lineId})`} strokeWidth="1.15" />
                  <path d={flapPath} transform="translate(20 13) scale(.929 .897)" stroke={`url(#${lineId})`} strokeOpacity=".55" strokeWidth=".55" />
                </svg>
                <NameMark variant="flap" />
              </div>
              <div className="flap-face flap-lining paper" style={{ clipPath: `url(#${clipId})` }}>
                <svg viewBox="0 0 560 220" preserveAspectRatio="none" fill="none">
                  <path d={flapPath} transform="translate(13 8) scale(.954 .94)" stroke="#9a7139" strokeWidth="1.15" />
                  <path d={flapPath} transform="translate(23 14) scale(.918 .872)" stroke="#9a7139" strokeOpacity=".5" strokeWidth=".65" />
                </svg>
              </div>
            </div>
          </div>
          <button type="button" className="seal-button" aria-label={copy.openSeal} onClick={onOpen} onPointerEnter={onIntent} tabIndex={-1} disabled={opening}>
            <WaxSeal />
          </button>
        </div>
      </div>
    </div>
  )
}
