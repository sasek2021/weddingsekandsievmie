import { useId } from 'react'
import { Crest } from './Decorations'

export function WaxSeal() {
  const id = useId()
  const wax = 'M51 5C58 7 61 5 69 8C77 11 77 15 84 20C90 24 90 29 94 37C98 45 93 51 94 59C95 66 89 72 86 79C82 87 77 87 69 91C59 97 54 94 48 96C39 98 33 93 25 91C18 88 17 82 12 76C6 70 8 63 5 56C1 48 5 43 6 36C6 28 13 25 17 19C22 12 28 13 35 8C40 5 45 4 51 5Z'
  return (
    <span className="wax-art" aria-hidden="true">
      <svg viewBox="0 0 100 100" fill="none">
        <defs>
          <radialGradient id={`${id}-gold`} cx=".32" cy=".22" r=".82">
            <stop stopColor="#eed196" /><stop offset=".31" stopColor="#cba664" />
            <stop offset=".65" stopColor="#ac7b3c" /><stop offset=".86" stopColor="#9b652d" />
            <stop offset="1" stopColor="#684321" />
          </radialGradient>
          <linearGradient id={`${id}-rim`} x1="15" y1="7" x2="83" y2="95" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff1b9" /><stop offset=".48" stopColor="#cca467" /><stop offset="1" stopColor="#70441f" />
          </linearGradient>
          <filter id={`${id}-light`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="surface" />
            <feSpecularLighting in="surface" surfaceScale="6" specularConstant=".56" specularExponent="22" lightingColor="#ffe5a8" result="shine">
              <feDistantLight azimuth="235" elevation="49" />
            </feSpecularLighting>
            <feComposite in="shine" in2="SourceAlpha" operator="in" result="highlight" />
            <feBlend in="SourceGraphic" in2="highlight" mode="screen" />
          </filter>
        </defs>
        <path d={wax} fill={`url(#${id}-gold)`} stroke={`url(#${id}-rim)`} strokeWidth="1.35" filter={`url(#${id}-light)`} />
        <path d={wax} transform="translate(4.4 4.5) scale(.91)" stroke="#ffe8ae" strokeOpacity=".45" strokeWidth="1.05" />
        <circle cx="50" cy="50" r="32" fill="#6b451d" fillOpacity=".13" stroke="#774a23" strokeOpacity=".75" strokeWidth="1.7" />
        <circle cx="50" cy="51" r="29.5" stroke="#ffe1a1" strokeOpacity=".65" strokeWidth=".85" />
        <path d="M30 69c11 7 29 8 40-1" stroke="#f0c885" strokeOpacity=".64" strokeWidth=".85" strokeLinecap="round" />
      </svg>
      <Crest className="wax-crest" />
    </span>
  )
}
