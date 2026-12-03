export type GalleryLocation = 'angkor' | 'boat'

export type GalleryPhoto = {
  src: string
  thumbnail: string
  width: number
  height: number
  location: GalleryLocation
  alt: string
}

type PhotoSource = [name: string, width: number, height: number, location: GalleryLocation, alt: string]

const photos: PhotoSource[] = [
  ["angkor-columns", 1600, 1066, "angkor", "គូស្វាមីភរិយាឈរចន្លោះសសរប្រាសាទអង្គរវត្ត"],
  ["boat-close-portrait", 1066, 1600, "boat", "គូស្វាមីភរិយាផ្អែកមុខជិតគ្នានៅលើទូកនាគ"],
  ["angkor-seated-couple", 1600, 1066, "angkor", "គូស្វាមីភរិយាអង្គុយលើថ្ម មុខប្រាសាទអង្គរវត្ត"],
  ["bride-gold-boat", 1600, 1066, "boat", "កូនក្រមុំអង្គុយក្នុងទូកនាគពណ៌មាស"],
  ["temple-twirl", 1066, 1600, "angkor", "គូស្វាមីភរិយារាំនៅក្បែរជញ្ជាំងប្រាសាទ"],
  ["boat-hand-heart", 1066, 1600, "boat", "គូស្វាមីភរិយាធ្វើបេះដូងដោយដៃនៅលើទូក"],
  ["bride-stone-carvings", 1066, 1600, "angkor", "កូនក្រមុំឈរក្បែរចម្លាក់ថ្ម"],
  ["temple-silver-parasol", 1066, 1600, "angkor", "គូស្វាមីភរិយាក្នុងសម្លៀកបំពាក់ពណ៌ប្រាក់ក្រោមឆ័ត្រ"],
  ["groom-stone-carvings", 1066, 1600, "angkor", "កូនកំលោះឈរក្បែរចម្លាក់ថ្ម"],
  ["angkor-parasol-landscape", 1600, 1066, "angkor", "គូស្វាមីភរិយាក្រោមឆ័ត្រនៅវាលស្មៅមុខអង្គរវត្ត"],
  ["temple-pool-candid", 1066, 1600, "angkor", "គូស្វាមីភរិយាញញឹមដាក់គ្នាក្បែរស្រះទឹក"],
  ["boat-candid-couple", 1066, 1600, "boat", "គូស្វាមីភរិយាសើចជាមួយគ្នានៅលើទូកនាគ"],
  ["temple-pool-portrait", 1066, 1600, "angkor", "គូស្វាមីភរិយាក្បែរស្រះទឹក មុខប្រាសាទអង្គរវត្ត"],
  ["bride-temple-pool", 1600, 1066, "angkor", "កូនក្រមុំអង្គុយក្បែរស្រះទឹក មុខប្រាសាទអង្គរវត្ត"],
  ["bride-naga-prow", 1600, 1066, "boat", "កូនក្រមុំនៅជាប់ក្បាលទូកនាគពណ៌មាស"],
  ["couple-boat-portrait", 1066, 1600, "boat", "គូស្វាមីភរិយាអង្គុយមើលគ្នានៅលើទូកនាគ"],
  ["boat-reflection-portrait", 1066, 1600, "boat", "គូស្វាមីភរិយានៅលើទូកនាគដែលឆ្លុះក្នុងទឹក"],
  ["boat-beneath-trees", 1066, 1600, "boat", "ទូកនាគជិះកាត់មាត់ទឹកក្រោមដើមឈើ"],
  ["boat-forest-landscape", 1600, 1066, "boat", "គូស្វាមីភរិយានៅលើទូកនាគក្បែរព្រៃបៃតង"],
  ["boat-couple-profile", 1066, 1600, "boat", "គូស្វាមីភរិយាអង្គុយមើលទៅម្ខាងនៅលើទូក"],
  ["boat-smiles", 1066, 1600, "boat", "កូនក្រមុំញញឹមដាក់កូនកំលោះនៅលើទូក"],
  ["boat-reflection-landscape", 1600, 1066, "boat", "គូស្វាមីភរិយាផ្អែកគ្នាលើទូកនាគពណ៌មាស"],
  ["angkor-columns-seated", 1600, 1066, "angkor", "គូស្វាមីភរិយាអង្គុយចន្លោះសសរប្រាសាទអង្គរវត្ត"],
  ["temple-close-embrace", 1066, 1600, "angkor", "គូស្វាមីភរិយាកាន់ដៃគ្នាក្បែរប្រាសាទ"],
  ["boat-quiet-water", 1066, 1600, "boat", "ទូកនាគពណ៌មាសក្នុងទឹកស្ងប់ស្ងាត់"],
  ["angkor-courtyard", 1600, 1066, "angkor", "គូស្វាមីភរិយាឈរនៅក្នុងបរិវេណប្រាសាទអង្គរវត្ត"],
  ["temple-pillar-portrait", 1066, 1600, "angkor", "គូស្វាមីភរិយាថតរូបក្បែរសសរថ្ម"],
  ["bride-gold-portrait", 1066, 1600, "angkor", "កូនក្រមុំស្លៀកពាក់ពណ៌មាស និងកូនកំលោះនៅខាងក្រោយ"],
  ["temple-portrait-close", 1066, 1600, "angkor", "គូស្វាមីភរិយាផ្អែកក្បាលជិតគ្នាក្បែរជញ្ជាំងថ្ម"],
  ["angkor-lawn-embrace", 1066, 1600, "angkor", "គូស្វាមីភរិយាអោបគ្នានៅលើវាលស្មៅមុខអង្គរវត្ត"],
  ["angkor-seated-bride", 1066, 1600, "angkor", "កូនក្រមុំអង្គុយលើថ្ម មុខប្រាសាទអង្គរវត្ត"],
  ["angkor-lawn-landscape", 1600, 1066, "angkor", "គូស្វាមីភរិយាក្រោមដើមឈើនៅវាលស្មៅអង្គរវត្ត"],
  ["angkor-lawn-portrait", 1066, 1600, "angkor", "គូស្វាមីភរិយាញញឹមនៅមុខប្រាសាទអង្គរវត្ត"],
  ["angkor-pool-standing", 1066, 1600, "angkor", "គូស្វាមីភរិយាឈរជាប់គ្នាក្បែរស្រះទឹក"],
  ["temple-silver-portrait", 1066, 1600, "angkor", "គូស្វាមីភរិយាក្នុងសម្លៀកបំពាក់ពណ៌ប្រាក់ក្បែរប្រាសាទ"],
  ["temple-silver-wide", 1066, 1600, "angkor", "គូស្វាមីភរិយាក្រោមឆ័ត្រមុខក្លោងទ្វារប្រាសាទ"],
  ["angkor-garden-walk", 1600, 1066, "angkor", "គូស្វាមីភរិយាដើរជាមួយគ្នានៅវាលស្មៅអង្គរវត្ត"],
  ["angkor-towers-portrait", 1600, 1066, "angkor", "គូស្វាមីភរិយាមុខកំពូលប្រាសាទអង្គរវត្ត"],
  ["boat-naga-tail-landscape", 1600, 1066, "boat", "គូស្វាមីភរិយាអោបគ្នាក្បែរកន្ទុយទូកនាគពណ៌មាស"],
  ["boat-temple-water", 1066, 1600, "boat", "គូស្វាមីភរិយានៅលើទូកក្បែរប្រាសាទ"],
  ["boat-silver-candid", 1066, 1600, "boat", "គូស្វាមីភរិយានៅលើទូកនាគក្នុងសម្លៀកបំពាក់ពណ៌ប្រាក់"],
  ["groom-boat-portrait", 1066, 1600, "boat", "កូនកំលោះអង្គុយម្នាក់ឯងនៅលើទូកនាគ"],
  ["angkor-pool-seated", 1600, 1066, "angkor", "គូស្វាមីភរិយាអង្គុយផ្អែកគ្នាក្បែរស្រះមុខអង្គរវត្ត"],
  ["angkor-standing-couple", 1066, 1600, "angkor", "គូស្វាមីភរិយាឈរកាន់ដៃគ្នានៅមុខប្រាសាទអង្គរវត្ត"],
]

export const weddingGallery: GalleryPhoto[] = photos.map(([name, width, height, location, alt]) => ({
  src: `/images/gallery/${name}.webp`,
  thumbnail: `/images/gallery/${name}-thumb.webp`,
  width,
  height,
  location,
  alt,
}))
