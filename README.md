# FixMate — Frontend

FixMate is a home-repair marketplace web app. Customers browse technician services, request
bookings, and pay online; technicians publish services and manage incoming requests; admins
moderate services, users, bookings, and transactions.

This repository is the **frontend only**. It is a Next.js App Router application that talks to a
separate FixMate REST/BetterAuth backend over HTTP. This README does not contain backend code,
deployed URLs, credentials, or admin accounts.

---

## Technology stack

- **Next.js 16.4.6** (App Router, Turbopack, Cache Components, Partial Prefetching)
- **React 19.3**
- **TypeScript 5**
- **Tailwind CSS 4.3** via `@tailwindcss/turbopack`
- **Base UI / shadcn-style** components, **lucide-react** and **react-icons** icons
- **motion** for animation, **sonner** for toasts
- **better-auth** React client for session/auth (`better-auth/react` + `inferAdditionalFields`)

---

## Installation and development

Requires Node.js (LTS) and npm.

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000` by default.

### npm scripts

| Script          | Purpose                                   |
| --------------- | ----------------------------------------- |
| `npm run dev`   | Start the development server (Turbopack). |
| `npm run build` | Create a production build.                |
| `npm run start` | Serve the production build.               |
| `npm run lint`  | Run ESLint.                               |

Type checking is not a separate script; run it directly:

```bash
npx tsc --noEmit
```

---

## Environment variables

Copy `.env.example` to `.env.local` (or set the variables in your host) and fill in your own values.
Only `NEXT_PUBLIC_*` variables belong in the frontend. **Never put secrets, API keys, or Stripe/ImgBB
credentials in this project** — those live on the backend.

| Variable               | Required | Description |
| ---------------------- | -------- | ----------- |
| `NEXT_PUBLIC_API_URL`  | Yes      | Base URL of the FixMate backend REST API. Must include the `/api` path prefix, e.g. `https://<backend-host>/api`. If the URL has no path, the client appends `/api` automatically. |
| `NEXT_PUBLIC_AUTH_URL` | No       | Origin of the BetterAuth backend **without** the `/api` suffix, e.g. `https://<backend-host>`. When omitted it is derived from `NEXT_PUBLIC_API_URL` by stripping a trailing `/api`. |
| `NEXT_PUBLIC_USD_TO_BDT_RATE` | No | USD-to-BDT display conversion rate. Defaults to `120`. This is a **fixed application setting, not a live exchange rate**; keep it identical to the server's `USD_TO_BDT_RATE`. |

Notes:

- These are `NEXT_PUBLIC_*` values, so they are **inlined at build time**. Set them before
  `npm run build` / `npm run start`, not only at runtime.
- If `NEXT_PUBLIC_API_URL` is missing or invalid, API calls fail gracefully with a configuration
  error (`API_URL_MISSING` / `INVALID_API_URL`).
- If `NEXT_PUBLIC_API_URL` does not end exactly in `/api`, set `NEXT_PUBLIC_AUTH_URL` explicitly so
  the auth client resolves the correct origin.

---

## Currency display (BDT)

- **USD is canonical.** All stored prices, booking final amounts, payment records, dashboard
  totals, and Stripe transactions remain in USD. The frontend never rewrites these values.
- **UI display is BDT.** `src/lib/currency.ts` converts canonical USD values to BDT and formats
  them as `৳ 5,500.00` (two decimals, thousands separators). `formatServicePrice()` in
  `src/lib/service-details.ts` delegates to this module.
- **Conversion rate.** `NEXT_PUBLIC_USD_TO_BDT_RATE` (default `120`) is a configurable application
  rate, **not a live exchange rate**. Set it to the same value as the server's
  `USD_TO_BDT_RATE`. The server also exposes the configured value at `GET /api/config/currency`.
- **No double conversion.** Only raw USD values from the API are passed to the formatter. Values
  already converted to BDT (`formatBdt`) are never converted again.
- **Stripe stays USD.** Checkout sessions and webhook verification use the server's USD amount.
  Payment pages distinguish BDT display amounts from the actual USD charge, and the payment
  history shows the original USD amount alongside the BDT display value.
- **Marketplace price filter.** The min/max price inputs are labelled in BDT and converted back to
  the API's USD query values before the request, so the backend contract is unchanged.

---

## Route overview

### Public routes

| Route             | Description |
| ----------------- | ----------- |
| `/`               | Marketing home page (hero, how it works, featured services, testimonials, stats). |
| `/services`       | Service marketplace with filters and pagination. |
| `/services/[id]`  | Service detail page and booking request panel. |
| `/sign-in`        | Sign-in form (guest-only; redirects signed-in users). |
| `/sign-up`        | Sign-up form for customer/technician accounts (guest-only). |
| `/payment/success`| Static post-checkout confirmation page. |
| `/payment/cancel` | Static checkout-cancelled page. |

### Dashboard routes (client-guarded)

| Route                               | Access                        |
| ----------------------------------- | ----------------------------- |
| `/dashboard`                        | Any signed-in app role; redirects to the matching dashboard. |
| `/dashboard/customer`               | Customer overview.            |
| `/dashboard/customer/bookings`      | Customer bookings + cancel/request actions. |
| `/dashboard/customer/payments`      | Payment history + Stripe checkout trigger. |
| `/dashboard/technician`             | Technician overview.          |
| `/dashboard/technician/my-services` | Technician service create/edit/list. |
| `/dashboard/technician/requests`    | Technician booking requests + status transitions. |
| `/dashboard/admin`                  | Admin overview/stats.         |
| `/dashboard/admin/users`            | Admin user management (role updates). |
| `/dashboard/admin/services`         | Admin service approval/rejection. |
| `/dashboard/admin/bookings`         | Admin booking browser (read-only). |
| `/dashboard/admin/transactions`     | Admin transactions/payments (read-only). |
| `/dashboard/profile`                | Shared profile editor for all roles. |

There is **no Next.js middleware**. Route protection is enforced in the client by
`useRequireAuth` / `DashboardShell`, and ultimately by the backend API on every request.

---

## Authentication and role-based navigation

- Auth is provided by **better-auth**, configured in `src/lib/auth-client.ts`. Authentication calls
  go to the BetterAuth origin; session cookies are sent with `credentials: "include"`.
- Sessions carry a user **role**: `customer`, `technician`, or `admin`.
- `src/lib/auth-session.ts` exposes session helpers, `getDashboardPath`, and `useRequireAuth`.
- `src/components/auth/dashboard-shell.tsx` maps each role to its allowed dashboard and links:
  - **customer** → overview, bookings, payments, profile
  - **technician** → overview, my services, booking requests, profile
  - **admin** → overview, users, services, bookings, transactions, profile
- Unauthenticated users are redirected to `/sign-in`. Users who open another role's dashboard are
  redirected to their own. Guest-only auth pages redirect signed-in users to their dashboard.
- The frontend guards are UX only; the backend remains the authority for authorization.

---

## Backend API connection requirements

- The app calls the REST API under `NEXT_PUBLIC_API_URL` using `fetch` with `credentials: "include"`
  (cookies). API responses are expected as `{ ok: true, data }` / `{ ok: false, error }`, with
  optional `meta` pagination for list endpoints.
- The backend must allow **CORS with credentials**: an explicit allowed origin (not `*`) that matches
  the deployed frontend, plus `Access-Control-Allow-Credentials: true`.
- Because session cookies are used:
  - Same-site frontend/backend: default cookies are fine.
  - Cross-site frontend/backend: session cookies must be `Secure` and `SameSite=None`.
- BetterAuth `trustedOrigins` on the backend must include the deployed frontend origin.
- Production backend traffic should be HTTPS.
- A typical production layout is a frontend at `https://<frontend-host>` and the API at
  `https://<backend-host>/api` (same origin or cross-origin both work if the above is configured).

---

## Stripe Checkout flow

1. On the customer **payments** page, the client calls
   `POST {NEXT_PUBLIC_API_URL}/payments/create-checkout-session` with `{ bookingId }`.
2. The backend creates a Stripe Checkout Session and returns `{ bookingId, sessionId, url }`.
3. The client redirects the browser to the returned Stripe `url` via `window.location.assign`.
4. After payment, Stripe returns the user to the backend-configured success/cancel URLs, which should
   point at this frontend's `/payment/success` and `/payment/cancel` pages.
5. Payment status is **confirmed server-side by a Stripe webhook**, not by the success page. The
   success page only explains that the booking will update once the webhook is processed.

Stripe Checkout and all stored payment amounts remain in **USD**; BDT is a display-only
conversion on the frontend. Never pass a BDT-converted value to the checkout API.

The **Stripe secret key, price configuration, webhook secret, and success/cancel URLs are all
backend settings**. The frontend holds no Stripe secrets.

---

## Image upload flow (ImgBB via the backend)

1. The **service** form and **profile** form use `ImageUploadField`.
2. On file selection the client validates type (JPEG/PNG/WEBP) and size (max 5 MB), then sends
   `multipart/form-data` to `POST {NEXT_PUBLIC_API_URL}/uploads/image` with fields `image` (file) and
   `purpose` (`profile` or `service`).
3. The backend uploads to **ImgBB** and returns `{ url, displayUrl, width, height, size, mime,
   filename, purpose }`.
4. The client stores the returned URL on the form and submits it with the service/profile payload.

The ImgBB API key stays on the backend. Uploaded images are served from ImgBB hosts, so
`next.config.ts` allows `i.ibb.co`, `ibb.co`, and `images.unsplash.com` in `images.remotePatterns`.
New image hosts must be added there or rendered with `unoptimized`.

---

## Build and validation

```bash
npx tsc --noEmit   # type check
npm run lint       # ESLint
npm run build      # production build
npm run start      # serve the production build
```

Ensure `NEXT_PUBLIC_API_URL` (and optionally `NEXT_PUBLIC_AUTH_URL`) are set in the build
environment, since public env vars are baked into the build.

---

## Deployment

The app is a standard Next.js App Router build and can be deployed to any Node-capable host
(e.g. Vercel or a Node server running `npm run build` then `npm run start`).

### Production checklist

1. **Build env vars:** set `NEXT_PUBLIC_API_URL` (with `/api`) and, if needed, `NEXT_PUBLIC_AUTH_URL`
   in the build/host environment. Rebuild after any change — these are inlined at build time.
2. **Backend CORS:** allow the deployed frontend origin with credentials, not `*`.
3. **Cookies:** use `Secure` cookies; add `SameSite=None` when frontend and backend are on different
   sites.
4. **BetterAuth:** add the deployed frontend origin to the backend's trusted origins; confirm
   `NEXT_PUBLIC_AUTH_URL` matches the backend auth origin.
5. **Stripe:** on the backend, set success/cancel URLs to the deployed `/payment/success` and
   `/payment/cancel` routes, and configure the webhook to a reachable backend endpoint.
6. **Images:** confirm uploaded images resolve from `i.ibb.co` (already allow-listed). Add any new
   host to `images.remotePatterns`.
7. **HTTPS:** serve both frontend and backend over HTTPS.
8. **Secrets:** keep all secrets (Stripe, ImgBB, database, auth) on the backend only; do not add
   them to frontend env or this repository.
9. **Smoke test:** sign in per role → dashboards load; service create/edit with image upload;
   service approval; booking request and status transitions; Stripe checkout redirect and
   success/cancel return; profile update.
