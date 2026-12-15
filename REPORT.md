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
| `/order/[code]?t=…` | Private order tracking: status, admin message or decline reason, receipt resubmission |
| `/track` | "Find your order": paste the private link (or see why it is incomplete) — no account needed |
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
- `npm test` — **22/22 pass** (validation, formatting, security/file-signature, i18n parity,
  direct-video URL rules, and Supabase auth email-template checks).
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
- **Visual pass (current branch, pending redeploy).** A headless Chromium (Playwright-download blocked,
  so `@sparticuz/chromium` + the AL2023 NSS libs were used instead) was run against the production build:
  screenshots at 320/360/390/768/1024/1440 px for the homepage, store, FAQ, how-it-works, contact, legal,
  auth, product-detail, account-shell and admin-shell surfaces; a scripted overflow check across 13
  routes × 5 widths; the Filipino locale was captured too. That pass drove the type scale, spacing
  rhythm, logo sizing, sticky offsets, mobile purchase bar and the empty-state layout fixes.

  **Correction (mobile pass).** That first overflow check reported a false all-clear: it compared
  `scrollWidth` to `clientWidth`, but `body { overflow-x: hidden }` clamped `scrollWidth`, so the check
  could not see anything. It also ran against an empty catalogue, so no long product copy was rendered.
  Once a real product existed, the phone layout broke exactly as the owner reported: content laid out at
  ~1135px inside a 354px viewport and clipped on the right. See §4a.

---

## 4a. Mobile responsiveness pass (every route)

**What the owner saw:** on an Android phone, the hero headline, product title, description, feature and
benefit rows, delivery note, sample-video block and the store cards all ran off the right edge; nothing
scrolled, everything was simply cut off.

**What actually caused it** (three separate causes, all reproduced locally before fixing):

1. **A bare `grid` sizes its single `auto` track to max-content.** Admin-typed content — the live product
   name, tagline, description, feature, benefit, delivery note and video title are all one 63-character
   token with no spaces — has a huge min-content width. `grid` without `grid-template-columns` (product
   detail, the feature/benefit pair, the home sections, the store results, the admin forms, the account
   and checkout layouts) stretched that track to **1135px inside a 354px viewport**, and every child,
   including the banner image, was drawn at that width and clipped.
2. **A flex child cannot shrink below its min-content width.** The admin product-form header (breadcrumb,
   title, "Editing <slug>" line) sat in a `flex` row with default `min-width: auto`, so the same long
   token pushed the whole page to 813px at 320px wide.
3. **`body { overflow-x: hidden }` hid the symptom but not the cause**, and it made every earlier
   `scrollWidth > clientWidth` audit report a false all-clear. It also clipped content that could have
   been scrolled to.
4. **`overflow: hidden` was also doing two jobs it should not.** On the product and checkout roots it
   silently disabled `position: sticky` (the desktop buy card had never actually pinned), and while
   removing it, the un-clipped decorative bloom widened the *initial containing block*, so
   `window.innerWidth` reported 560px in a 360px viewport and the fixed mobile buy bar stretched to 560px.

**Fixes, at the source:**

- New `.grid-stack` utility (`grid-template-columns: minmax(0, 1fr)`) applied to all 36 bare stacks;
  responsive `sm:` / `lg:` columns still layer on top.
- New `.break-token` utility (`overflow-wrap: anywhere`) on product names, taglines, descriptions,
  feature/benefit items, video titles, delivery notes, order product names, category names and admin
  header copy; `overflow-wrap: break-word` globally for body copy, headings, list and table cells.
- `min-w-0` on the flex column that refused to shrink; product header reflowed to its own row on phones.
- `html { overflow-x: clip }` replaces the `body` clip so only the aria-hidden brand-color blooms bleed past
  the edge; nothing else is hidden.
- Replaced the root `overflow-hidden` on the product and checkout pages with **`overflow-x: clip`**, which
  contains the decorative bloom without creating a scroll container. That restores `position: sticky` on
  the buy column (it now pins at its `lg` offset and stops with its column), and keeps the initial
  containing block, `window.innerWidth` and the fixed mobile buy bar at the true viewport width.
- Product detail h1 trimmed to `clamp(1.6rem, 3.4vw, 2.6rem)` so the smallest phones get a comfortable
  title instead of a wall of 25px+ text.

**Verification:** every public, auth, legal, product, account-form and admin-form surface is rendered at
320 / 360 / 390 / 414 / 768 / 1024 / 1440 px and checked element by element (each node's rect against the
viewport, `aria-hidden` decoration excluded): **0 offenders, `scrollWidth == clientWidth` everywhere**.
Desktop at 1440px is unchanged (same hero, type scale, 12-column rows, multi-column card grids).
`tsc` clean, `next build` succeeds, `npm test` 19/19, mobile sheet navigation and the fixed mobile buy bar
re-verified. The regression fixture (`/qa-fixture`, `/qa-fixture/admin`, 404 unless `QA_FIXTURE=1`) and
`scripts/audit-mobile.mjs` make this repeatable; the rules are documented in README → *Mobile layout rules*.

---

## 5. Full-site audit (this pass)

Every page, form, server action, API route and database operation was walked through, and the failures
reported from the live site were traced to root causes rather than patched at the surface.

### 5a. What was broken and what fixed it

| # | Symptom | Root cause | Fix |
| --- | --- | --- | --- |
| 1 | Admin order page answered **404 "That page is not here"** for every order | `orders` and `receipts` reference each other twice (`orders.current_receipt_id` ⇄ `receipts.order_id`), so PostgREST rejects the bare `receipts(*)` embed as ambiguous. The page treated the failed query as "not found". | The order row is now read on its own; receipts, profile, product and events are fetched separately. A failed query renders an error card with the message instead of hiding behind `notFound()`. |
| 2 | `/account` showed **0 orders in every tile** and `/account/orders` was empty while "Order placed MLX-2026-01005" existed | Same ambiguous embed, *plus* the history query filtered on `orders.user_id` only. Guest checkouts have `user_id = null`, and a customer who typed a different Gmail for delivery had no link to the account at all. | Reads no longer embed receipts (`attachReceipts()` does one explicit `.in("order_id", …)` query). History now matches ownership, `orders.account_email` (new column, written at checkout and backfilled) and the delivery Gmail, so an order can never disappear from the account that placed it. Query errors render a warning instead of the cheerful empty state. |
| 3 | Guest orders never appeared in the customer's history | Nothing linked them to an account | `claim_guest_orders(email)` (SECURITY DEFINER RPC) links ownerless orders on login/registration; a `/track` page lets a guest reopen a saved private link without an account. |
| 4 | A re-submitted receipt was written and then immediately marked `superseded` | The "supersede old pending receipts" `UPDATE` ran **after** the new receipt was inserted `pending`, so it matched the new row | Order reversed: older pending receipts are superseded first, then the new receipt becomes `current_receipt_id`, and `declined_at`/`admin_message` are cleared so the order is cleanly back in the queue. |
| 5 | Products could only point at a **YouTube** link; no upload, no inline playback | No storage path, no player | New `products.sample_video_path / _mime / _size`, uploaded to the public `banners` bucket (50 MB, mp4/webm/mov). The admin form uploads from the device, previews it before saving, and Replace/Remove deletes the old object. The product page streams it from a same-origin `/api/public/sample-video/[productId]` endpoint that forwards `Range` requests, so scrubbing works and the player is native (`controls`, `playsInline`, `aspect-video`, silent download link fallback). |
| 6 | YouTube/Vimeo embeds still rendered when a page link was saved | Legacy `sample_video_url` still fed an `<iframe>` | Embeds removed entirely. Only a self-hosted upload — or a pasted **direct** `.mp4/.webm` link — can produce a player. A YouTube link is now rejected at validation with an explanation, and the one legacy YouTube value on the live product was cleared (the product itself was kept). |
| 7 | `/order/[code]` threw a 500 when service-role credentials were absent | `createSupabaseAdminClient()` throws at module use | `supabaseAdminConfigured()` gate: the tracking page renders "this link cannot be opened", the receipt API returns a 503 message, the video route returns 404. No stack traces. |
| 8 | Admin lists could show "no records" when the query actually failed | `{ data }` destructured without `error` in admin orders / customers | Errors are logged and shown as an inline warning above the table. |
| 9 | Customer totals in Admin → Customers ignored guest orders | Counted by `user_id` only | Counted by profile id, `account_email` and `customer_email`, so guest orders are attributed to the customer who owns that Gmail. |
| 10 | Account tabs: "My Orders" did not highlight on `/account/orders/<id>`; the phone row was a scrolling strip that cut off two of the five tabs | Exact `pathname === href` match, `shrink-0` + `overflow-x-auto` | Prefix-aware active state (`/account` stays exact) and a wrapping tab row. |
| 11 | Unknown order status could render as a raw i18n key | `t()` returns the key when it is missing | Falls back to a humanised status label. |
| 12 | Approve/decline notifications were skipped for guest orders | `if (order.user_id)` guard | Falls back to the profile that owns `account_email` / `customer_email`. |

### 5b. Order workflow, verified against the live database and site

Fixtures were written with SQL that mirrors exactly what each server action writes, then read back through
the real rendered pages (the sandbox has no outbound HTTPS to Supabase or Vercel, so requests are made with
`fetch_page` and SQL through the Supabase connector).

| Step | Order | Result |
| --- | --- | --- |
| Guest checkout (no account, Gmail + receipt) | `MLX-2026-01006` | Stored with `user_id = null`, private tracking token, receipt row linked as `current_receipt_id` |
| Signed-in checkout with a **different delivery Gmail** | `MLX-2026-01007` | `user_id` + `account_email` set, `customer_email` = the typed Gmail |
| Tracking page, pending | `MLX-2026-01006` | "Your order is pending verification", masked Gmail, GCash, ₱100, reference, receipt name, private-link warning |
| Admin decline with a written reason | `MLX-2026-01001` | `status = rejected`, `rejection_reason` stored, `declined_at` set, event logged |
| Customer view after decline | `MLX-2026-01001` | "Your receipt needs another look", the admin's reason verbatim, and a working resubmission form |
| Admin approve with a written message | `MLX-2026-01007` | `status = verified`, receipt `approved`, `admin_message` stored, notification inserted for the owner |
| Customer view after approval | `MLX-2026-01007` | "Your order is approved" + the admin's message verbatim |
| Account history predicate | `official.masterlabx@gmail.com` | Returns both `01005` (delivery Gmail differs) and `01001` — the empty-history bug is gone |
| Invalid / edited link | `/order/MLX-2026-99999?t=…` | "This link cannot be opened … Do not shorten or edit the link" |
| Video endpoint with no upload | `/api/public/sample-video/<id>` | Clean 404 JSON, never a 500 |

Local checks: `tsc --noEmit` clean, `next build` clean, `npm test` 19/19, and a route sweep on a local
`next start` (`/`, `/store`, `/faq`, `/how-it-works`, `/contact`, `/login`, `/register`, `/track`,
`/qa-fixture*`, `/admin` → 307, `/account` → 307, invalid tracking link → 200 with the safe message).

### 5c. Still needs configuration (owner action)

1. **Publish at least one product with its three private files** — the catalogue has one published product;
   paid publishing requires the Claude Skill, the bonus Masterprompt and the full video guide.
2. **Upload a real MP4 sample** in Admin → Products → *Public sample video*. Storage, permissions, the API
   route and the player are wired and verified; the actual 50 MB round-trip could not be exercised from the
   sandbox (no outbound HTTPS), so do one upload on the first product and confirm playback on a phone.
3. **Payment account details.** GCash carries the live number; Maya / GoTyme / Wise / PayPal still need real
   account names and numbers before they are enabled. Nothing is enabled twice or guessed.
4. **Custom SMTP** for `official.masterlabx@gmail.com` (Google app password) — otherwise verification and
   reset mails use Supabase's rate-limited default sender.
5. **Google OAuth** stays hidden until a client ID/secret is supplied.
6. **Legal placeholders** — registered business name, address and jurisdiction are still bracketed.
7. **Delete the two synthetic test orders** when convenient: `MLX-2026-01006` (guest) and
   `MLX-2026-01007` (approved). They are real rows so you can click through the admin screens first; the
   check constraint allows `receipts.status` to be `superseded`/`cancelled`, and each order can be removed
   with `delete from public.orders where reference_id in ('E2EGUEST01','E2EACCT01');` — nothing else is
   touched by that statement.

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

## 7. Authentication email branding (Dec 2026)

- Added 13 Supabase Auth HTML templates under `supabase/templates/`, based on the exact supplied KitHaus wordmark. They use a responsive warm-ivory/white layout, inlined email-safe styles, an orange-to-red CTA with solid-color fallback, and secure Supabase action variables. Signup copy and subject match the requested welcome message. Signup, recovery, email change, invite, magic link, reauthentication, and notification templates are covered.
- Added `public/brand/masterlabx-email-logo.png` (wide email header) and `public/brand/masterlabx-email-avatar.png` (square provider/profile asset), derived from the uploaded logo.
- Updated the real Supabase Auth redirect config: site URL remains `https://masterlabx.vercel.app`; exact `/auth/callback` is explicitly allow-listed alongside the existing production/preview/local patterns. Signup and resend still send users to `/account`; password reset still routes to `/reset-password` after server-side token exchange.
- **Not yet fully active in email delivery:** the latest live Auth configuration reports SMTP host `smtp.gmail.com`, port `465`, username/sender address set to the MasterLabX Gmail mailbox, and sender name `MasterLabX`. This confirms settings are saved but does not verify Google's SMTP authentication or successful delivery. Auth template content and subjects still show Supabase defaults until an owner pastes the provided files in Supabase Dashboard; the connector cannot mutate email templates.
- Supabase cannot set a Google profile photo. Update the sending Google account's profile image separately if using Gmail. A verified custom sending domain/BIMI may be required for Gmail to show a branded inbox avatar to all recipients.
- Verification performed: `npm test` **22/22**, `npx --no-install tsc --noEmit` clean. Auth callback logic remains intact; no signup, login, verification, or reset flows were replaced.

### 7a. Signup error follow-up

The supplied `/register` screenshot showed the server action's generic fallback. Auth config currently shows saved SMTP settings, and the database has a confirmed signup within the last 24 hours; this does not identify the specific failed request or guarantee SMTP delivery. Updated `registerAction` to log only the provider status/code/name (not email, password, raw response, or link) and map common duplicate-email, send-rate-limit, confirmation-delivery, and profile-trigger failures to clearer next steps. For an unclassified provider error, check the Vercel function logs for `[auth] signUp failed` and its status/code. Signup still uses the existing Supabase flow and confirmation redirect.

### 7b. Verification-email retry UX

The mobile screenshot now confirms the Supabase Auth mail send itself is failing (the app displays the SMTP/confirmation-delivery category). Added a visible Resend verification link on registration, made `/verify-email` collect an email address when opened without a query parameter, and made the resend action surface/log safe provider error metadata rather than claiming a message was sent when Supabase returned an error. Resend still uses the server-side `/auth/callback?next=/account` redirect. This improves recovery and diagnostics; the SMTP transport still needs a valid Google App Password/provider configuration to actually deliver email.
