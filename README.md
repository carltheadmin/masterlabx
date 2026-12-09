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
- **Responsiveness:** verified from **320px** up on every route (see *Mobile layout rules* below).

---

## Mobile layout rules

The storefront is audited at 320 / 360 / 390 / 414 / 768 / 1024 / 1440 px on every route. Three rules
keep it that way, and each one exists because a phone screenshot proved the failure:

1. **Never stack with a bare `grid`.** A `grid` without `grid-template-columns` gets one `auto` track,
   which is sized to *max-content*. One unbreakable word (the owner can type a 60-character product name
   with no spaces) then widens that track past the viewport, and every child — headings, images, cards —
   is laid out at that width and clipped at the right edge. Use **`.grid-stack`** (it declares
   `grid-template-columns: minmax(0, 1fr)`) and add `sm:` / `lg:` columns on top.
2. **Break admin-entered strings.** `body`, headings and list/table text get `overflow-wrap: break-word`
   globally; product names, taglines, descriptions, feature/benefit items, video titles and order lines
   also carry **`.break-token`** (`overflow-wrap: anywhere`) because those come straight from the admin
   console. Flex children that hold such text need `min-w-0` — a flex item's default `min-width: auto`
   refuses to shrink below its min-content width.
3. **Clip only decoration, with `clip`.** `html` has `overflow-x: clip` so the aria-hidden violet blooms
   can bleed off the edge without the page scrolling sideways. Prefer `overflow-x-clip` over `overflow-
   hidden` on any section holding a glow: `hidden` creates a scroll container (so `position: sticky`
   inside it stops working), and an un-clipped wide bloom widens the initial containing block, which
   makes `window.innerWidth` and `fixed inset-x-0` bars wider than the phone. Never use either to hide a
   layout bug — content overflow must be fixed at the source.

Verify a change with the regression fixture and the audit:

```bash
npm run build
QA_FIXTURE=1 npx next start -p 3000      # /qa-fixture renders every surface with hostile content
node scripts/audit-mobile.mjs            # every route × 7 widths, reports each element outside the viewport
```

`/qa-fixture` and `/qa-fixture/admin` render the real components with a 63-character unbroken product
name, tagline, description, list item, video title, category, FAQ and profile name. They answer **404**
unless `QA_FIXTURE=1` is set, so they ship inert. The audit needs a Chromium binary
(`puppeteer-core` + `@sparticuz/chromium`); it is a manual QA tool and is not part of `npm test`.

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
**Ordering:** `/checkout/[productId]` (no account needed) · `/order/[code]?t=<token>` (private status page)
**Legal:** `/legal/terms` · `/legal/privacy` · `/legal/refund` · `/legal/license`
**Auth:** `/login` · `/register` · `/forgot-password` · `/reset-password` · `/verify-email` · `/auth/callback` · `/auth/logout`
**Customer:** `/account` · `/account/orders` · `/account/orders/[id]` · `/account/products` · `/account/notifications` · `/account/settings`
**Admin:** `/admin` · `/admin/products` · `/admin/categories` · `/admin/faqs` · `/admin/content` · `/admin/orders` · `/admin/verification` · `/admin/customers` · `/admin/notifications` · `/admin/payments` · `/admin/email` · `/admin/settings` · `/admin/audit`

## How an order works

1. **Checkout** — the customer types their full name and Gmail, picks a payment method, sees that
   method's instructions/QR/account details, uploads a receipt, reviews the total, and presses
   *Proceed to order*. No account is created and nothing is auto-approved.
2. **Confirmation** — a page titled *Your order is pending verification* shows the reference
   (`MLX-YYYY-#####`), the status, and a private link to `/order/[code]?t=<token>`. The token is
   generated server-side (24 random bytes, base64url) and is the only thing that can open the order.
3. **Admin review** — every order lands in **Admin → Orders** and **Admin → Payment verification** with
   the customer's name, Gmail, product, amount, method, reference, time and a clickable receipt preview.
   *Approve* requires the admin to type the message the customer will read; *Decline* requires a reason.
4. **Status** — the tracking page shows *Pending verification*, *Approved* (with the admin's message), or
   *Declined* (with the reason and a form to upload a corrected receipt, which puts the order back in the
   queue). Receipts are served through five-minute signed URLs; the page sends `no-referrer` so the token
   never leaks through a Referer header.

Emails are masked on the tracking page, receipt files stay in the private `receipts` bucket, and guest
orders have `user_id = NULL` so the owner-only RLS policies can never match them — every guest read goes
through the service-role client after the tracking token checks out (`src/lib/orders.ts`).

## Database

Migrations: `supabase/migrations/20261209120000_masterlabx_store.sql` (core schema) and
`20261209210000_guest_checkout_and_tracking.sql` (guest checkout + tracking).

Tables: `categories`, `products`, `product_versions`, `orders`, `receipts`, `order_events`, `faqs`,
`notifications`, `profiles`, `app_settings`, `rate_limits`, `audit_logs`, `upload_sessions`.
Helpers: `is_admin()`, `has_purchased()`, `consume_rate_limit()`, `assign_order_code()`,
`new_order_tracking_token()`.

`orders` carries the checkout facts (`customer_name`, `customer_email`, `reference_id`, `paid_on`), the
private `tracking_token`, and the admin-facing `admin_message` / `rejection_reason`. `user_id` and
`receipts.user_id` are nullable so guest orders can exist without a profile.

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
