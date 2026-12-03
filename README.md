# Sakada Wedding

A Khmer wedding invitation built with React, TypeScript, Tailwind CSS, and Vite.

```sh
npm install
npm run dev
```

Edit the couple, main wedding date, ceremony days, ritual order, venue, and media in `src/data/wedding.ts`. The cover and countdown use the main wedding date. The countdown ends at midnight in Cambodia at the start of that date.

Add confirmed start times to individual rituals as `time: 'HH:MM'`. The page shows a pending notice while any times are missing. The venue coordinates point the Google Maps link to the exact location. The optional lunar date and parents' names appear when supplied. Optional local audio can be set with `media.music`.

Edit the Khmer interface text in `src/data/i18n.ts`.

Set `siteUrl` in `src/data/wedding.ts` to the public invitation URL. Update the 1200 × 630 share card at `public/images/wedding-share.jpg` when the names, dates, or portrait change.

```sh
npm run build
npm run lint
```
