import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type HtmlTagDescriptor } from 'vite'
import { copy } from './src/data/i18n.js'
import { portraitMobileMedia, portraitSrcSet, wedding } from './src/data/wedding.js'
import { khmerWeddingDate } from './src/data/weddingDates.js'

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function metaTags(attribute: 'name' | 'property', entries: Record<string, string>): HtmlTagDescriptor[] {
  return Object.entries(entries).map(([key, content]) => ({ tag: 'meta', attrs: { [attribute]: key, content } }))
}

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'wedding-metadata',
    transformIndexHtml(html) {
      const { siteUrl, groom, bride, media: { shareImage, portrait } } = wedding
      const names = `${groom.name} និង ${bride.name}`
      const title = `${names} · ${copy.invitationLabel}`
      const description = `${copy.invite} · ${khmerWeddingDate}`
      const imageUrl = new URL(shareImage.src, siteUrl).href
      const imageAlt = `${copy.invitationLabel} · ${names} · ${khmerWeddingDate} · ${copy.portrait}`
      const tags: HtmlTagDescriptor[] = [
        { tag: 'link', attrs: { rel: 'canonical', href: siteUrl } },
        ...metaTags('property', {
          // 'og:type': 'website',
          // 'og:locale': 'km_KH',
          // 'og:title': title,
          // 'og:description': description,
          // 'og:url': siteUrl,
          // 'og:image': imageUrl,
          // 'og:image:secure_url': imageUrl,
          // 'og:image:type': 'image/jpeg',
          // 'og:image:width': String(shareImage.width),
          // 'og:image:height': String(shareImage.height),
          // 'og:image:alt': imageAlt,
        }),
        ...metaTags('name', {
          description,
          // 'twitter:card': 'summary_large_image',
          // 'twitter:title': title,
          // 'twitter:description': description,
          // 'twitter:image': imageUrl,
          // 'twitter:image:alt': imageAlt,
        }),
        // { tag: 'link', attrs: { rel: 'preload', as: 'image', href: '/images/paper-grain.webp' } },
        // { tag: 'link', attrs: { rel: 'preload', as: 'image', href: portrait.mobile, media: portraitMobileMedia, fetchpriority: 'high' } },
        { tag: 'link', attrs: { rel: 'preload', as: 'image', imagesrcset: portraitSrcSet, imagesizes: '100vw', media: `not all and ${portraitMobileMedia}`, fetchpriority: 'high' } },
      ]
      return {
        html: html.replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`),
        tags: tags.map((tag) => ({ ...tag, injectTo: 'head' })),
      }
    },
  }],
})
