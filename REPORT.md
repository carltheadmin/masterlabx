# MasterLabX — Build Report

**Delivered:** the full MasterLabX storefront, bilingual (EN/FIL) marketing site, customer account area,
manual-verification order flow, and a private admin console, backed by Supabase and deployed on Vercel.

- **Production URL:** https://masterlabx.vercel.app
- **Repository:** `carltheadmin/masterlabx`, branch `arena/5f983860-masterlabx`
- **Supabase project:** `nxjqwjenlaklzwxxtzsu`
- **Stack:** Next.js 16.5.1 (App Router, Turbopack build), React 19, Tailwind CSS v4, Supabase (Auth + Postgres + Storage), Vercel

---

## 1. What was built

### Public site
| Route | Purpose |
| --- | --- |
| `/` | Hero, library visual, trust stats, featured + latest products, niches, bonuses, 8-step ordering, FAQ preview, support |
| `/store` | Searchable/filterable catalog (query, niche, free/paid, price and name sort) |
| `/product/[slug]` | Product detail: description, feature list, price (PHP/USD), optional public sample video, Buy Now, prefill from checkout |
| `/how-it-works` | Ordering walkthrough, payment-review explanation, what arrives by email |
| `/faq` | Grouped, bilingual FAQ accordion |
| `/contact` | Discord + email support, "include your Order ID" guidance |
| `/legal/{terms,privacy,refund,license}` | Four policies in English, with clearly bracketed owner fields |
| `/robots.txt`, `/sitemap.xml`, `not-found`, `error` | SEO + error surfaces; sitemap is generated from published products |

### Auth
`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, plus
`/auth/callback` (email confirmation / recovery / OAuth code exchange) and `/auth/logout`.
Google OAuth is implemented but **off by default** (`NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`).

### Customer account (`/account/*`)
- Dashboard: verified-email status, active orders, quick links.
- Orders list + detail: status timeline, receipt history, rejection reason, receipt resubmission.
- Products: every verified purchase, with delivery status and a link to the order.
- Notifications: in-app inbox, mark read / mark all read.
- Settings: profile (name, country, locale), password change, resend verification email.
- `/account/error`: friendly denial page for authenticated users who hit an admin-only route.

### Admin console (`/admin/*`, admin role only)
Dashboard, Products (list / new / edit, i18n copy, version + private file uploads, publish toggle),
Categories, FAQs (CRUD + one-click starter FAQ import), Content editor (every marketing string, EN/FIL),
Orders (filters) and Order review, Verification queue, Customers, Notifications, Payments, Email,
Settings, Audit log.

### Data layer
`supabase/migrations/20261209120000_masterlabx_store.sql` creates: `categories`, `products`,
`product_versions`, `orders`, `receipts`, `order_events`, `faqs`, `notifications`, `profiles`,
`app_settings`, `rate_limits`, `audit_logs`, `upload_sessions`, plus `is_admin()`, `has_purchased()`,
`consume_rate_limit()`, `assign_order_code()`, profile-protection triggers, full RLS and storage policies.

Three storage buckets: `banners` (public, 5 MB), `product-files` (private, 50 MB), `receipts` (private, 10 MB).

---

## 2. Admin workflow (the operational loop)

1. **Products → Add Product.** Bilingual title/short/long description, price in PHP and USD (or free),
   niche, banner upload (auto-resized to 1280×720 WebP), feature list, optional public sample video,
   private files (the Claude Skill, the bonus Masterprompt, the video guide), publish toggle.
2. **Payments.** Enable only the methods you can actually receive (GCash, Maya, GoTyme, Wise, PayPal),
   enter account name/number and instructions. Disabled methods never render at checkout.
3. **Order review.** Customer picks a method at checkout, pays, and uploads a receipt (JPG/PNG/PDF,
   ≤10 MB, verified by magic bytes). Status becomes `receipt_submitted`.
4. **Verification.** Admin opens the receipt (5-minute signed URL), compares amount / reference / date,
   then **Approve** (status `verified`) or **Reject** with a mandatory ≥10-character reason (customer is
   notified and can resubmit).
5. **Delivery.** Admin checks a confirmation box and gets a prefilled Gmail compose link to the customer's
   address, sending the private files manually. Confirming delivery writes an `order_events` row and an
   `audit_logs` row and notifies the customer.
6. **Aftercare.** Customers see each verified purchase in `/account/products`; the files themselves are
   only ever sent by Gmail. Notifications and the audit log record everything.

Order status machine: `pending → receipt_submitted → rejected ↔ receipt_submitted → verified → delivered`.
One product per order, no cart.

---

## 3. Security decisions

- **RLS everywhere.** Anonymous visitors read only published categories/products/FAQs and public settings;
  customers read only their own orders, receipts, notifications and profile. Admin access is derived from
  `profiles.role` via `is_admin()`, never from client claims.
- **Service key stays server-side.** `SUPABASE_SECRET_KEY` is a Vercel *sensitive* env var with no
  `NEXT_PUBLIC_` prefix; `src/lib/supabase/admin.ts` is `server-only` and every call site calls
  `requireUser()` / `requireAdmin()` first.
- **No client-trusted authorization.** `src/proxy.ts` only refreshes the session and adds cheap redirects;
  layouts, pages and server actions re-check the role on every request.
- **Price integrity.** Checkout re-reads the product server-side, stores the expected amount on the
  order, and the admin compares the receipt against it — a tampered form cannot change the price.
- **Private files never public.** `product-files` and `receipts` are private buckets. Receipts are shown
  to the owner and the admin only through server-issued signed URLs that expire in 5 minutes; product
  files have no download route at all and leave the system only by Gmail.
- **Upload hardening.** Allowlisted purposes, per-purpose size caps, magic-byte sniffing (not the declared
  MIME type), re-encoding of banners through `sharp`, generated storage paths, no user-controlled filenames.
- **Rate limiting, fail-closed.** Hashed client fingerprint (no raw IPs stored) → `consume_rate_limit()`.
  Login 8/10 min, register 5/hr, password reset 4/hr, password change 5/hr, email verify 3/hr,
  checkout 10/hr, receipt upload 8/hr; duplicate active orders are blocked.
- **Gates.** Login requires a verified email (`mailer_autoconfirm: false`); unverified users are routed to
  `/verify-email`. Admin area requires the admin role; non-admins are sent to `/account/error`.
- **Audit trail.** Logins, admin mutations, approvals/rejections and deliveries are written to
  `audit_logs`; order lifecycle changes also to `order_events`.
- **Admin escalation blocked.** Triggers prevent a user from changing their own `role`/`is_blocked`;
  the app never creates a second admin.
- **Secrets and errors.** Generic login errors, no credential logging, no stack traces to the browser,
  `X-Frame-Options`/CSP-adjacent defaults from Next, and no secrets in the client bundle.

---

## 4. Current state (verified)

Checked in the sandbox against a production `next start` build and again against the live Vercel
deployment:

- `npx tsc --noEmit` — clean.
- `npx next build` — succeeds; all routes compile, 11/11 static pages.
- `npm test` — **19/19 pass** (validation, formatting, security/file-signature, i18n key parity).
- Route smoke test, local: 13 marketing/auth routes `200`, unknown path `404`,
  `/admin`, `/account`, `/checkout/<uuid>` `307 → /login?next=…`.
- Live deployment: `/`, `/store`, `/faq`, `/how-it-works`, `/contact`, `/login`, `/legal/*`,
  `/robots.txt`, `/sitemap.xml` render with correct titles and content; `/admin` correctly redirects
  to `/login?next=%2Fadmin`; `/product/<unknown-slug>` returns 404.
- Bilingual switch verified: `Cookie: mlx_lang=fil` serves Filipino strings on the marketing pages and
  FAQ (the legal documents are English-only by design).
- Empty states are honest: no mocked products, "No products published yet", trust rating shown as
  "Not yet verified", 1,000+ orders labelled as pre-launch experience.
- Live data seeded: 6 categories, 23 FAQs, settings rows, 1 admin profile. 0 products (yours to publish).
- Vercel project `masterlabx` created and connected to the repo; production deployment `READY` and
  aliased to `masterlabx.vercel.app`.
- Supabase auth URLs updated: site URL `https://masterlabx.vercel.app`, redirect allow-list covers the
  production domain, the team preview pattern, and `http://localhost:3000/**`.

---

## 5. Not verified / open items

These are stated plainly because they could not be exercised from here:

1. **No browser-based visual QA.** No headless Chromium could be installed in the sandbox (download
   blocked). All UI verification is server-rendered HTML, CSS-class audits, and TypeScript/build checks.
   Layout, hover states, mobile breakpoints, and animation only exist as code — please eyeball them.
2. **No live payment leg.** There is no card processor by design — all five methods are manual
   (GCash, Maya, GoTyme, Wise, PayPal) and every one ships disabled with empty account fields. No real
   payment → receipt → approval → delivery cycle has been run end-to-end.
3. **Payment details are masked.** The GCash / Maya / GoTyme QR images on file show masked numbers, and
   all methods are disabled by default. Real account details must be entered in Admin → Payments before
   any method is enabled; the page warns about this.
4. **Email delivery uses Supabase's default sender** until custom SMTP (e.g. Gmail app password) is
   configured. Admin → Email shows the current state and a warning. Signup confirmation, recovery and
   password-change mails therefore have low deliverability today.
5. **Google OAuth is disabled.** The code path exists (`NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`), but no Google
   client ID/secret has been supplied; the button stays hidden.
6. **Legal copy has owner placeholders** — `[Registered business name]`, `[Registered business address]`,
   `[Jurisdiction]` — plus "intended policy" wording that must be reviewed before going live.
7. **No real products yet.** Product cards, detail pages, file delivery, updates, and the storefront SEO
   entries have only been tested against the empty state and the type layer.
8. **Uploads not exercised with real 50 MB files** (network-restricted sandbox); size and signature logic
   is unit-tested, but the storage round-trip is untested.
9. **Admin UI actions not clicked through.** Approve/reject/deliver flows are verified by code review,
   types and build only.

---

## 6. Setup for a new owner (short)

```bash
npm install
cp .env.example .env.local   # fill in the four values below
npm run dev                  # http://localhost:3000
```

Environment variables:

| Key | Scope | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | public | `https://nxjqwjenlaklzwxxtzsu.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | `sb_publishable_…` |
| `NEXT_PUBLIC_SITE_URL` | public | canonical origin, no trailing slash |
| `SUPABASE_SECRET_KEY` | **server only** | service-role key, never `NEXT_PUBLIC_` |

Run `supabase/migrations/20261209120000_masterlabx_store.sql` against the project (already applied to
`nxjqwjenlaklzwxxtzsu`), then promote your account:
`update profiles set role = 'admin' where email = 'you@example.com';`

See `README.md` for the full route map, deployment steps and an owner checklist.
