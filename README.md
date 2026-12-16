# Sakada Wedding

A Khmer wedding invitation with a private guest manager, personalized invitation links, and invitation delivery tracking. Built with Next.js, React, TypeScript, Tailwind CSS, Better Auth, Drizzle, and Neon Postgres.

## Local development

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. The public invitation is at `/`; the private guest manager is at `/admin/guests`.

## Admin access

Set these Vercel project environment variables for every environment where the admin should be available:

- `ADMIN_EMAIL` — the only email address allowed to administer the guest list.
- `ADMIN_PASSWORD` — the initial administrator password (at least 8 characters; use a strong, unique password).
- `BETTER_AUTH_SECRET` — a random secret of at least 32 characters for session signing.
- `DATABASE_URL` — the Neon Postgres connection string.
- `NEXT_PUBLIC_SITE_URL` — optional canonical public URL used when generating guest invitation links. Otherwise the app uses the active Vercel URL.

Sign in at `/admin/sign-in` with the configured email and password. On first sign-in, the app creates the administrator account using those credentials. Public account registration is disabled, and all admin data and mutations require a valid session for `ADMIN_EMAIL`.

## Guest invitations

Add guests individually or import a CSV with a `guest_name` (or `name`) column. Optional columns are `phone`, `telegram_username`, and `guest_group`; group values are `Family`, `Friends`, or `Colleagues`. Each guest receives a cryptographically random invitation URL. Opening the URL shows the existing wedding invitation personalized with that guest's name. Guest phone numbers and contact details are only returned to signed-in administrators.

Use **Send** to open Telegram, copy the invitation URL, or invoke the device share sheet. Copying a link does not change its status. Invitations are marked sent only after the administrator confirms delivery or the native share action completes successfully.

## Database

The Neon database contains the Better Auth tables (`user`, `session`, `account`, `verification`) and the existing `guests` table. The guest table includes a unique token per invitation and a unique index to prevent duplicate guest names with the same phone number. The project uses Drizzle for application queries and the Neon integration's `DATABASE_URL` for both auth and guest records.

## Wedding content

Edit the couple, main wedding date, ceremony days, ritual order, venue, and media in `src/data/wedding.ts`. The cover and countdown use the main wedding date. Add confirmed start times to individual rituals as `time: 'HH:MM'`. Edit the Khmer interface text in `src/data/i18n.ts`.

Set `siteUrl` in `src/data/wedding.ts` to the public invitation URL. Update the 1200 × 630 share card at `public/images/wedding-share.jpg` when names, dates, or the portrait change.

## Deployment

Connect this GitHub repository to the Vercel project and deploy with the Next.js framework preset and the repository root as the project root. Install and build commands are detected from `package.json` (`npm install` and `npm run build`). Add the required environment variables above to Preview and Production in the Vercel project settings; keep `BETTER_AUTH_SECRET` identical across deployments that need to share sessions. Use a stable `NEXT_PUBLIC_SITE_URL` for production links so invitation URLs do not change between deployments. Database changes are managed through the connected Neon integration; do not run Drizzle Kit migrations against the existing database.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```
