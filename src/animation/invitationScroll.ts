import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { portraitMobileMedia } from '../data/wedding'

const motionAllowed = '(prefers-reduced-motion: no-preference)'

function driftPhoto(image: HTMLElement, from: number, to: number, trigger: Pick<ScrollTrigger.Vars, 'trigger' | 'start' | 'end'>) {
  const offset = (distance: number) => Math.sign(distance) * Math.min(Math.abs(distance), image.offsetHeight * .04)
  // Scale from the center to cover the crop without a large zoom on short screens.
  const scaleFor = (distance: number) => 1 + Math.abs(offset(distance)) * 2.1 / Math.max(1, image.offsetHeight)

  gsap.fromTo(image, { y: () => offset(from), scale: () => scaleFor(from) }, {
    y: () => offset(to),
    scale: () => scaleFor(to),
    ease: 'none',
    scrollTrigger: { ...trigger, scrub: .45, invalidateOnRefresh: true },
  })
}

export function createInvitationScroll(hero: HTMLElement, sections: HTMLElement) {
  const portrait = hero.querySelector<HTMLElement>('.portrait-media')
  const venueCrop = sections.querySelector<HTMLElement>('.venue-photo-crop')
  const venueImage = venueCrop?.querySelector('img')
  const formalPhoto = sections.querySelector('.formal-photo')
  const watermark = sections.querySelector('.blessing-watermark')
  const monogram = sections.querySelector('.closing-panel .name-mark--cover')
  const media = gsap.matchMedia()
  let monogramRevealed = false

  media.add({ motion: motionAllowed, compact: `(max-width: 767px), ${portraitMobileMedia}` }, ({ conditions }) => {
    if (!conditions?.motion) return
    const { compact } = conditions

    if (portrait) {
      driftPhoto(portrait, 0, compact ? 12 : 30, { trigger: hero, start: 'top top', end: 'bottom 25%' })
    }
    if (venueImage) {
      const distance = compact ? 5 : 10
      driftPhoto(venueImage, -distance, distance, { trigger: venueCrop, start: 'top 95%', end: 'bottom 15%' })
    }
  })

  media.add(motionAllowed, () => {
    for (const heading of sections.querySelectorAll('.section-title')) {
      gsap.fromTo(heading, { y: 10, opacity: .78 }, {
        y: 0, opacity: 1, duration: .62, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: heading, start: 'top 91%', once: true },
      })
    }
    if (formalPhoto) {
      gsap.fromTo(formalPhoto, { y: 14, opacity: .65 }, {
        y: 0, opacity: 1, duration: .65, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: formalPhoto, start: 'top 90%', once: true },
      })
    }
    if (watermark) {
      gsap.fromTo(watermark, { opacity: .2 }, {
        opacity: 1, duration: 1.15, ease: 'sine.out', clearProps: 'opacity',
        scrollTrigger: { trigger: watermark, start: 'top 88%', once: true },
      })
    }
    if (monogram && !monogramRevealed) {
      ScrollTrigger.create({
        trigger: monogram,
        start: 'top bottom',
        once: true,
        onEnter: () => {
          monogramRevealed = true
          monogram.setAttribute('data-monogram-reveal', '')
        },
      })
    }

    return () => monogram?.removeAttribute('data-monogram-reveal')
  })

  return () => media.revert()
}
