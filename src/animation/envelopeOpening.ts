import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(CustomEase)

const liftEase = CustomEase.create('paper-lift', '0.34, 0.04, 0.19, 1')
const drawEase = CustomEase.create('paper-draw', '0.38, 0.10, 0.22, 1')
const flapDuration = 1.16
const cardAngle = 5
const beats = {
  release: 0.16,
  setAside: 0.61,
  unfold: 1.16,
  draw: 2.35,
  drop: 3.69,
  approach: 3.96,
  fade: 4.84,
}

export function createEnvelopeOpening(intro: HTMLElement, onComplete: () => void) {
  const select = gsap.utils.selector(intro)
  const float = select<HTMLElement>('.envelope-float')[0]
  const stage = select<HTMLElement>('.envelope-stage')[0]
  const seal = select<HTMLElement>('.seal-button')[0]
  const letterPosition = select<HTMLElement>('.letter-position')[0]
  const letter = select<HTMLElement>('.letter')[0]
  const hinge = select<HTMLElement>('.flap-hinge')[0]
  const flap = select<HTMLElement>('.flap')[0]
  const flapMidpoint = beats.unfold + flapDuration / 2

  const bounds = float.getBoundingClientRect()
  const viewport = intro.getBoundingClientRect()
  const topBar = intro.closest('main')?.querySelector('.topbar')?.getBoundingClientRect()
  const visibleTop = (topBar?.bottom ?? viewport.top + 58) + 10
  const visibleBottom = viewport.bottom - 17
  const targetX = viewport.left + viewport.width / 2
  const aperture = visibleBottom - visibleTop
  const scale = Math.min(1, aperture / (bounds.height + hinge.offsetHeight + 12))
  const targetHingeY = visibleTop + (aperture - (bounds.height + hinge.offsetHeight) * scale) / 2 + hinge.offsetHeight * scale
  const targetY = targetHingeY + bounds.height * scale / 2
  const x = targetX - (bounds.left + bounds.width / 2)
  const y = targetY - (bounds.top + bounds.height / 2)

  const letterInset = letterPosition.offsetTop
  const tiltClearance = letter.offsetWidth / 2 * Math.sin(cardAngle * Math.PI / 180)
  const letterLift = Math.min(bounds.height * 0.58, (targetHingeY - visibleTop) / scale + letterInset - tiltClearance)
  // The pocket remains in front until the letter's lowest corner clears the mouth.
  const bodyLower = letterInset + letter.offsetHeight + tiltClearance + 8 - letterLift
  const bodyExit = (viewport.bottom - targetHingeY) / scale + hinge.offsetHeight + 20
  const cardCenterFromHinge = letterInset + letter.offsetHeight / 2
  const cardRestY = (viewport.top + viewport.height * 0.52 - targetHingeY) / scale - cardCenterFromHinge
  const cameraScale = Math.min(
    viewport.width * 0.94 / (letter.offsetWidth * scale),
    (visibleBottom - visibleTop) * 0.92 / (letter.offsetHeight * scale),
    1.57 / scale,
  )
  const sealBounds = seal.getBoundingClientRect()
  const sealExitX = viewport.right - sealBounds.left + Math.max(0, -x) + 12

  return gsap.timeline({ paused: true, onComplete })
    .to(seal, { scale: 0.93, duration: 0.16, ease: 'power2.out' }, 0)
    .to(select('.intro-copy, .intro-actions, .intro-location'), { opacity: 0, duration: 0.64, ease: 'sine.inOut' }, beats.release)
    .to(seal, { y: -seal.offsetHeight * 0.4, scale: 1.12, rotation: -11, duration: 0.45, ease: liftEase }, beats.release)
    .to(select('.wax-art > svg:first-child'), {
      filter: 'drop-shadow(0 13px 9px #101409ad) drop-shadow(0 2px 2px #17170b)',
      duration: 0.45,
      ease: liftEase,
    }, beats.release)
    .to(seal, { x: sealExitX, y: seal.offsetHeight * 0.57, rotation: 24, scale: 0.93, duration: 0.56, ease: 'sine.inOut' }, beats.setAside)
    .set(seal, { visibility: 'hidden' }, beats.unfold + 0.01)
    .to(float, { x, y, scale, duration: 1.06, ease: 'sine.inOut' }, beats.unfold - 0.23)
    .to(flap, { rotationX: 180, duration: flapDuration, ease: 'sine.inOut' }, beats.unfold)
    // Switch faces at the hinge so WebKit never paints the lining through the closed flap.
    .set(select('.flap-front'), { visibility: 'hidden' }, flapMidpoint)
    .set(select('.flap-lining'), { visibility: 'visible' }, flapMidpoint)
    .set(hinge, { zIndex: 1 }, flapMidpoint)
    .to(select('.flap-shadow'), { y: 20, opacity: 0, duration: 0.56, ease: 'power2.out' }, beats.unfold)
    .to(letter, { y: -letterLift, rotation: -cardAngle, duration: 1.34, ease: drawEase }, beats.draw)
    .to(stage, { '--body-y': `${bodyLower}px`, duration: 1.34, ease: drawEase }, beats.draw)
    .to(stage, { '--body-y': `${bodyExit}px`, duration: 0.83, ease: 'power2.in' }, beats.drop)
    .to(letter, { y: cardRestY, rotation: 0, scale: cameraScale, duration: 1.42, ease: 'power2.inOut' }, beats.approach)
    .to(select('.transition-veil'), { opacity: 1, duration: 0.66, ease: 'sine.inOut' }, beats.fade)
}
