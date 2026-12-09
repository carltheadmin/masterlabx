# MasterLabX

Your Hub for AI Mastery — a bilingual (English/Filipino) store for Claude Skills with manual payment
verification and manual Gmail delivery.

- **Live:** https://masterlabx.vercel.app
- **Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · Supabase (Auth, Postgres, Storage) · Vercel

Full architecture, security decisions and the honest verification status live in [REPORT.md](./REPORT.md).

## Brand and design system

- **Logo:** `public/brand/masterlabx-official-logo.png` is the owner-supplied artwork and the only brand
  mark in the product. It is never recoloured, cropped, redrawn or placed on a hardcoded light surface.
  Every surface renders it through `src/components/site/logo.tsx` (`Logo`, `LogoByWidth`, `LogoLockup`),
  which scales the untouched square PNG down and positions the lockup inside a fixed-height box, so the
  mark stays pixel-identical in the header, footer, auth screens, account area, admin console, product
  cards, checkout and empty states. The white "Master" half of the lockup means the mark is always shown
  on the dark ink surfaces.
- **Icons / social cards:** `npm run assets` derives `src/app/icon.png`, `src/app/apple-icon.png`,
  `src/app/opengraph-image.png` and `public/favicon.png` from the same PNG (cropped to the transparent
  margin, never redrawn). Re-run it only if the source file changes; the script asserts the 900×900
  canvas it was measured against.
- **Type:** Plus Jakarta Sans Variable for UI and display, Instrument Serif italic for the short accent
  phrases that echo the italic wordmark. Both are self-hosted via Fontsource, so there is no render-blocking
  Google Fonts request.
- **Tokens:** `src/app/globals.css` holds the whole system — ink/surface palette, one violet brand ramp
  sampled from the logo, spacing rhythm (`.container-x`, `.section`), type scale (`.h1`, `.h2`, `.lede`,
  `.eyebrow`, `.accent`), controls (`.btn*`, `.field`, `.chip`, `.badge*`, `.table-wrap`, `.data-table`)
  and the `.grid-bg` / `.glow-line` hero treatments. New UI should compose these classes instead of
  hardcoding hex values.
- **Responsiveness:** layouts are verified from 360px up (mobile sheet navigation, single-column stacks,
  horizontally scrollable account tabs, sticky filters, sticky spec panels from `lg`).

---

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in the four required values
npm run dev                    # http://localhost:3000
```

```bash
npm run typecheck              # tsc --noEmit
npm test                       # node:test suite (validation, format, security, i18n)
npm run assets                 # regenerate icons + social card from the official logo
npm run build && npm start     # production build
```

## Environment variables

| Key | Scope | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser + server | yes |
| `NEXT_PUBLIC_SITE_URL` | browser + server | yes (canonical origin, no trailing slash) |
| `SUPABASE_SECRET_KEY` | **server only** | yes (service role; never prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | browser | optional, `true` only after Google OAuth is configured |

## Routes

**Public:** `/` · `/store` · `/product/[slug]` · `/how-it-works` · `/faq` · `/contact`
**Legal:** `/legal/terms` · `/legal/privacy` · `/legal/refund` · `/legal/license`
**Auth:** `/login` · `/register` · `/forgot-password` · `/reset-password` · `/verify-email` · `/auth/callback` · `/auth/logout`
**Customer:** `/account` · `/account/orders` · `/account/orders/[id]` · `/account/products` · `/account/notifications` · `/account/settings`
**Admin:** `/admin` · `/admin/products` · `/admin/categories` · `/admin/faqs` · `/admin/content` · `/admin/orders` · `/admin/verification` · `/admin/customers` · `/admin/notifications` · `/admin/payments` · `/admin/email` · `/admin/settings` · `/admin/audit`

## Database

Single migration: `supabase/migrations/20261209120000_masterlabx_store.sql`.

Tables: `categories`, `products`, `product_versions`, `orders`, `receipts`, `order_events`, `faqs`,
`notifications`, `profiles`, `app_settings`, `rate_limits`, `audit_logs`, `upload_sessions`.
Helpers: `is_admin()`, `has_purchased()`, `consume_rate_limit()`, `assign_order_code()`.

Buckets: `banners` (public, 5 MB), `product-files` (private, 50 MB), `receipts` (private, 10 MB).

Apply it with the Supabase dashboard SQL editor, `supabase db push`, or any Postgres client. Then make
yourself the admin:

```sql
update profiles set role = 'admin' where email = 'your-admin@example.com';
```

## Deploying

1. Import the repository into Vercel (framework preset: Next.js, no custom build command).
2. Add the four env vars above; mark `SUPABASE_SECRET_KEY` as *sensitive* and scope it to production +
   preview.
3. Deploy. In Supabase → Authentication → URL Configuration set the site URL to the deployment origin and
   add `https://your-domain/**` and `http://localhost:3000/**` to the redirect allow-list.
4. Sign up, confirm your email, promote your profile, then log in at `/admin`.

## Owner checklist (before announcing the store)

- [ ] Enter real payment details in **Admin → Payments** and enable only the methods you can receive.
- [ ] Replace the masked GCash/Maya/GoTyme QR images, or rely on the text details.
- [ ] Configure custom SMTP in Supabase (or accept default-sender deliverability for now).
- [ ] Fill `[Registered business name]`, `[Registered business address]` and `[Jurisdiction]` in the legal pages.
- [ ] Publish real products with 16:9 banners (≥1280×720), private skill files and video guides.
- [ ] Only after real reviews exist, enable the customer rating and the order count on the homepage.
- [ ] Configure Google OAuth before setting `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`.
