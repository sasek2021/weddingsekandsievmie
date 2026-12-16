import { weddingGallery, type GalleryPhoto } from './gallery.js'

type Person = { name: string; shortName: string; parents?: { father: string; mother: string } }
type ImageAsset = { src: string; width: number; height: number }
export type RitualMotif = 'welcome' | 'offering' | 'blessing' | 'procession' | 'haircut' | 'candle' | 'knot' | 'meal'
type Ritual = { title: string; description: string; motif?: RitualMotif; time?: string }

export type WeddingDay = {
  date: string
  lunarDate?: string
  title: string
  motif?: RitualMotif
  rituals: Ritual[]
}

type WeddingDetails = {
  siteUrl: string
  groom: Person
  bride: Person
  mainDate: string
  lunarDate?: string
  programme: [WeddingDay, ...WeddingDay[]]
  venue: { name: string; locality: string; mapQuery?: string; coordinates?: { lat: number; lng: number } }
  media: {
    shareImage: ImageAsset
    portrait: Record<'small' | 'medium' | 'large' | 'mobile', string>
    invitationPhoto: ImageAsset
    venuePhoto: ImageAsset & { thumbnail: string }
    gallery: GalleryPhoto[]
    music: string | null
  }
}

const jasminePhoto = { src: '/images/wedding-jasmine.webp', thumbnail: '/images/wedding-jasmine-640.webp', width: 1280, height: 853 }
const mainDate = '2027-01-08'

// Add confirmed ceremony times here when available.
export const wedding: WeddingDetails = {
  siteUrl: 'https://weddingsekandsievmie.vercel.app/',
  groom: { name: 'សា សេក', shortName: 'សេក' },
  bride: { name: 'សាន ស៊ីវម៉ី', shortName: 'ស៊ីវម៉ី' },
  mainDate,
  programme: [
    {
      date: '2027-01-07',
      lunarDate: 'ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែមិគសិរ ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
      title: 'ពិធីសូត្រមន្តចម្រើនមង្គល',
      motif: 'blessing',
      rituals: [
        { title: 'ទទួលស្វាគមន៍ភ្ញៀវ និងសាច់ញាតិ', motif: 'welcome', description: 'ជួបជុំក្រុមគ្រួសារទាំងសងខាង។' },
        { title: 'ពិធីសែនព្រេន', motif: 'offering', description: 'គោរពរំឭកគុណដូនតា និងសុំពរជ័យសិរីមង្គល។' },
        { title: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត', motif: 'blessing', description: 'និមន្តព្រះសង្ឃសូត្រមន្ត និងប្រោះព្រំប្រសិទ្ធពរជ័យដល់គូស្វាមីភរិយា។' },
      ],
    },
    {
      date: mainDate,
      lunarDate: 'ថ្ងៃសុក្រ១កើត ខែបុស្ស ឆ្នាំមមី អដ្ឋស័ក ព.ស. ២៥៧០',
      title: 'ពិធីមង្គលអាពាហ៍ពិពាហ៍',
      motif: 'procession',
      rituals: [
        { title: 'ពិធីហែជំនូន', motif: 'procession', description: 'ក្រុមគ្រួសារកូនកំលោះហែជំនូនជូនគ្រួសារកូនក្រមុំ។' },
        { title: 'ពិធីកាត់សក់បង្កក់សិរី', motif: 'haircut', description: 'ចាស់ទុំ និងញាតិមិត្តប្រសិទ្ធពរជ័យដល់គូស្វាមីភរិយាថ្មី។' },
        { title: 'ពិធីបង្វិលពពិល', motif: 'candle', description: 'ជូនពរគូស្វាមីភរិយាឱ្យមានសុភមង្គល និងសេចក្តីចម្រុងចម្រើន។' },
        { title: 'ពិធីសំពះផ្ទឹម និងចងដៃ', motif: 'knot', description: 'ចាស់ទុំ និងញាតិមិត្តចងដៃជូនពរដល់គូស្វាមីភរិយា។' },
        { title: 'ពិធីពិសាភោជនាហារ', motif: 'meal', description: 'ពិសាភោជនាហារ និងអបអរសាទរជាមួយក្រុមគ្រួសារ និងភ្ញៀវកិត្តិយស។' },
      ],
    },
  ],
  venue: {
    name: 'ភូមិចំបក់',
    locality: 'ឃុំចុងអំពិល ស្រុកកញ្ជ្រៀច ខេត្តព្រៃវែង',
    coordinates: { lat: 11.6697622, lng: 105.4257424 },
  },
  media: {
    shareImage: { src: '/images/wedding-share.jpeg', width: 1200, height: 630 },
    portrait: {
      small: '/images/wedding-hero-640.webp',
      medium: '/images/wedding-hero-1280.webp',
      large: '/images/wedding-hero-1536.webp',
      mobile: '/images/wedding-hero-mobile.webp',
    },
    invitationPhoto: { src: '/images/gallery/angkor-standing-couple.webp', width: 1066, height: 1600 },
    venuePhoto: jasminePhoto,
    gallery: weddingGallery,
    music: '/audio/wedding-theme.m4a',
  },
}

const { small, medium, large } = wedding.media.portrait
export const portraitMobileMedia = '(max-width: 1024px) and (orientation: portrait)'
export const portraitSrcSet = `${small} 640w, ${medium} 1280w, ${large} 1536w`
