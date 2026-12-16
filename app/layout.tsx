import type { Metadata, Viewport } from 'next'
import '@fontsource/moul/khmer-400.css'
import '@fontsource/moulpali/khmer-400.css'
import '@/src/index.css'
import './globals.css'
import '@/app/admin/guests/guests.css'
import { wedding } from '@/src/data/wedding'

export const metadata: Metadata = {
  metadataBase: new URL(wedding.siteUrl),
  title: 'សិរីសួស្តីអាពាហ៍ពិពាហ៍ · សា សេក និង សាន ស៊ីវម៉ី',
  description: 'សូមគោរពអញ្ជើញចូលរួមពិធីមង្គលការរបស់ សា សេក និង សាន ស៊ីវម៉ី។',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    locale: 'km_KH',
    title: 'សិរីសួស្តីអាពាហ៍ពិពាហ៍ · សា សេក និង សាន ស៊ីវម៉ី',
    description: 'សូមគោរពអញ្ជើញចូលរួមពិធីមង្គលការរបស់ សា សេក និង សាន ស៊ីវម៉ី។',
    images: [{ url: wedding.media.shareImage.src, width: wedding.media.shareImage.width, height: wedding.media.shareImage.height }],
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = { themeColor: '#141811', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="km" className="bg-background"><body>{children}</body></html>
}
