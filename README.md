# Go Nepal Expedition — Tours, Treks, Kailash Yatra & Vehicle Rental Platform

## Quick Hosting Stack Summary
1. **Next.js `16.4.6`** — Full-stack framework (App Router, Turbopack, API Route Handlers)
2. **React `19.3.0`** — Frontend UI library (`react-dom` `19.3.0`)
3. **TypeScript `5`** — Static typing across frontend & backend
4. **Prisma `6.19.3`** — ORM, migrations & database seeding (`@prisma/client`)
5. **PostgreSQL** — Relational production database (`DATABASE_URL`)
6. **Tailwind CSS `4.3.3`** — Utility styling (`@tailwindcss/turbopack`) + custom CSS
7. **Authentication & Security** — `jose` (JWT), `@node-rs/argon2` & `bcryptjs` (password hashing), `otpauth` (TOTP 2FA), `qrcode`, `zod` (validation)
8. **Nodemailer `10.6.1`** — Transactional SMTP email delivery
9. **Lucide React `1.73.0`** — Icon library
10. **jsPDF `4.2.1`** — Client-side PDF itinerary/booking export
11. **Node.js `20+` & npm** — Runtime & package manager (`tsx` for seed/sync scripts)

**Required Environment Variables for Hosting** (see `env.example`):
- `DATABASE_URL` (PostgreSQL connection string)
- Auth / JWT secrets & cookie settings
- SMTP credentials (`Nodemailer`)
- Optional: Google OAuth, Turnstile, Google Analytics IDs

**Build & Start Commands for Hosting:**
```bash
npm install && npx prisma generate && npm run build
npm run start
```

---

## Components, Backend & Tech Stack

### 1. Frontend Stack
- **Framework:** **Next.js `16.4.6`** (App Router, Turbopack, Cache Components & Partial Prefetching)
- **UI Library:** **React `19.3.0`** & **TypeScript `5`**
- **Styling:** **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`) + custom CSS modules (`src/frontend/styles/go-nepal.css`)
- **Icons & Typography:** **Lucide React `1.73.0`**, **Playfair Display** (display serif), and **Plus Jakarta Sans** (body/UI sans-serif)
- **Client-Side Utilities:** **jsPDF `4.2.1`** (itinerary/booking PDF generation), **qrcode `1.5.4`** (QR generation for 2FA/tickets)

### 2. Backend & Server Layer
- **Server Framework:** Next.js App Router **Route Handlers (`src/app/api/**`)** & Server Components (`server-only`)
- **Database & ORM:** **PostgreSQL** with **Prisma `6.19.3`** (`@prisma/client` + `prisma/schema.prisma`)
- **Seed & Sync Scripts (`tsx`):**
  - `prisma/seed.ts` — Core trips, treks, tours, users, and baseline seed data
  - `prisma/seed-kailash.ts` — Seeds all 4 Kailash Mansarovar Yatra routes (`KKR`, `KHK`, `LKH`, `LKJ`) with full itineraries, fixed departures, and expenses
  - `prisma/sync-priority-seo.ts` — Syncs priority SEO packages and metadata
- **Authentication & Security:**
  - **JWT Sessions:** `jose` (`6.2.18`)
  - **Password Hashing:** `@node-rs/argon2` (`2.2.2`) & `bcryptjs` (`3.0.3`)
  - **Two-Factor Authentication (TOTP):** `otpauth` (`9.6.0`) + `qrcode` (`1.5.4`)
  - **Input Validation:** `zod` (`4.6.7`)
- **Email & Notifications:** **Nodemailer `10.6.1`** (transactional booking/inquiry & verification emails)
- **Backend Modules (`src/backend/`):**
  - `admin/` — Admin panel business logic
  - `data/` — Static/hybrid datasets (`trips.ts`, `treks.ts`, `expeditions.ts`, `kailash-mansarovar.ts`, `vehicles.ts`, `journal.ts`, `priority-seo-packages.ts`)
  - `lib/` — Auth, DB client, mailer, and shared helpers

### 3. Frontend Component Architecture (`src/frontend/components/`)
| Folder | Responsibility |
| --- | --- |
| `public/` | Homepage (`GoNepalHomeClient`), navigation mega-menus, subpage shell, destination catalog, itinerary accordion, scroll progress rail, booking sidebars, review sliders |
| `kailash/` | Reusable pilgrimage templates (`TripFacts`, `RouteOverview`, `TripHighlights`, `ItineraryTimeline`, `DepartureCalendar`, `PricingSection`, `IncludedExcluded`, `AdditionalExpenses`, `PreparationGuide`, `RelatedRoutes`) |
| `vehicles/` | Fleet catalog, route filter/search form, individual vehicle detail pages & sticky quote card |
| `journal/` | Magazine-style traveler blog cards, category filters, and interactive reader comments |
| `account/` | Traveler profile, bookings, and account management UI |
| `auth/` | Login, signup, email verification, forgot/reset password forms |
| `analytics/` | Visitor and booking analytics components |
| `seo/` | Structured metadata, OpenGraph, and LLM discovery helpers (`llms.txt`, `llms-full.txt`) |

### 4. Key Application Routes (`src/app/`)
- **Public Discovery:** `/`, `/destinations`, `/destinations/category/tours`, `/destinations/[slug]`, `/treks`, `/compare`, `/gallery`, `/guides`, `/reviews`
- **Kailash Mansarovar Yatra (4 Independent Routes):**
  - `/destinations/kailash-mansarovar-yatra/kkr-overland-via-kodari`
  - `/destinations/kailash-mansarovar-yatra/khk-helicopter-via-humla`
  - `/destinations/kailash-mansarovar-yatra/lkh-helicopter-from-lucknow`
  - `/destinations/kailash-mansarovar-yatra/lkj-jeep-via-humla`
- **Vehicle Rental:** `/vehicle-rental`, `/vehicle-rental/[vehicleSlug]`
- **Editorial & Trust:** `/journal`, `/about`, `/team`, `/vision`, `/why-go-nepal`, `/responsible-travel`, `/legal-documents`, `/payment-details`, `/terms`, `/privacy`
- **Auth & Account:** `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`, `/account`
- **Admin Dashboard:** `/admin`, `/admin/trips` (*Trips & Tours* management with strict Trips/Tours filter switcher and global search)

---

## Overall Project Overview

**Go Nepal Expedition** is a full-stack Himalayan travel, trekking, pilgrimage, and tourism transportation web platform built with **Next.js 16**, **React 19**, **Prisma**, and **PostgreSQL**.

It combines an editorial, high-contrast public storefront (featuring **Deep Navy `#0f1c2e`**, **Himalayan Teal `#0f766e`**, and **Warm Orange `#f07010`**) with complete backend management for trips, tours, inquiries, and user accounts:

- **Curated Homepage Experience:** Features a logo loading dock transition, click-controlled **Tours in Nepal** and **Treks in Nepal** mega-menus, a 3-slide auto-advancing hero showcase (`Pokhara & Sarangkot`, `Annapurna Base Camp`, `Vehicle Rental`), live animated stats counter, **Popular Tours in Nepal** expandable grid, a **6-step Advance Booking Procedure** wavy timeline, a **5-card arched Himalayan Trekking Packages** auto-swap carousel, a scroll-triggered **Cultural & Heritage Tours** 2×2 split reveal, **Shortest Routes by Our Guide**, **Vehicle Rental** preview, **Client Reviews**, and **Traveler Blogs**.
- **Rich Trip & Pilgrimage Detail Pages:** Every trek, tour, and Kailash Mansarovar route (`KKR`, `KHK`, `LKH`, `LKJ`) shares a clean, open, de-boxed editorial layout with a feathered split hero, vibrant filled telemetry icons, sticky scroll-spy sub-nav, left-edge vertical scroll progress rail, interactive **Fixed Departure Dates** calendar (with Full Moon batch indicators), chevron accordion itineraries, structured **Costing** & **Additional Expenses** ledgers, tinted **Included/Excluded** sections, FAQs, and a persistent sticky right-side booking sidebar.
- **Side-by-Side Trip Comparison:** Allows travelers to compare multiple Nepal treks, tours, or Kailash routes across elevation, duration, difficulty, season, tariff, and highlights — including one-click **Quick Popular Matchups**.
- **Vehicle Rental Service:** Dedicated transportation portal with fleet categories (`4WD Jeeps`, `SUVs`, `Hiace Vans`, `Tourist Buses`), custom quote search, individual vehicle detail pages, and sticky right-side inquiry panels.
- **Traveler Blogs & Community:** Magazine-style travel stories with category filtering, related tours, verified reviews, and reader comments.
- **Secure Admin & Traveler Accounts:** Full JWT + Argon2/bcrypt authentication with optional TOTP 2FA, email verification via Nodemailer, traveler account views, and a dedicated **`/admin/trips`** dashboard separating **Trips & Treks** and **Tours** cleanly (with global search and orange-highlighted Tours badges).

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (.env)
# Add your PostgreSQL DATABASE_URL, auth secrets, and SMTP credentials.

# 3. Generate Prisma client, push schema, and seed data
npm run db:generate
npm run db:push
npm run db:seed
npx tsx prisma/seed-kailash.ts

# 4. Run development server
npm run dev
```

### Useful Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js 16 dev server (`http://localhost:3000`) |
| `npm run build` | Production build |
| `npm run typecheck` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run db:studio` | Open Prisma Studio database viewer |
| `npm run db:sync-seo` | Sync priority SEO metadata |
