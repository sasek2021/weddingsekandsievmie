import { copy } from './i18n.js'
import { wedding } from './wedding.js'

const locale = 'km-KH'
const number = new Intl.NumberFormat(locale, { numberingSystem: 'khmr', useGrouping: false })
const twoDigits = new Intl.NumberFormat(locale, { numberingSystem: 'khmr', minimumIntegerDigits: 2, useGrouping: false })

export const mainDateInCambodia = Date.parse(`${wedding.mainDate}T00:00:00+07:00`)
const mainDateParts = khmerDateParts(wedding.mainDate)
export const khmerWeddingDate = `${mainDateParts.day} ${mainDateParts.month} ${mainDateParts.year}`

export function khmerDateParts(iso: string) {
  const date = new Date(iso)
  return {
    day: khmerNumber(date.getUTCDate()),
    month: copy.months[date.getUTCMonth()],
    weekday: copy.weekdays[date.getUTCDay()],
    year: khmerNumber(date.getUTCFullYear()),
  }
}

export function khmerNumber(value: number, pad = false) {
  return (pad ? twoDigits : number).format(value)
}
