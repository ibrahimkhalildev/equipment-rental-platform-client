<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Equipment Rental Platform — Client Engineering Guidelines

Frontend application (`equipment-rental-platform-client`) for the Equipment Rental Platform, a multi-role marketplace enabling equipment owners to list inventory, customers to browse, book, and pay via Stripe Checkout, and administrators to moderate listings and track platform analytics.

## Tech Stack & Workspace Setup

- **Framework:** Next.js `16.5.3` (App Router), React `19.3.1`, TypeScript (`strict: true`, path alias `@/*` → `./src/*`).
- **Next.js Configuration:** `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`, and `@tailwindcss/turbopack` are enabled in `next.config.ts`. Consult `node_modules/next/dist/docs/` before implementing routing, caching, proxy/middleware, or server data-fetching patterns.
- **Styling & UI:** Tailwind CSS `4.3.3` with a consistent component library (shadcn/ui, HeroUI, or DaisyUI), Framer Motion for motion choreography, a charting library for dashboard analytics, and Toast / SweetAlert notifications.
- **Auth & Authorization:** BetterAuth (MongoDB Adapter) supporting Email/Password and Google OAuth, paired with JWT tokens verified by the Express backend's RBAC middlewares (`verifyToken`, `verifyRenter`, `verifyOwner`, `verifyAdmin`).
- **External Integrations:** Separate Express.js + MongoDB REST API, Stripe Checkout for online payments, and imgbb for media uploads.

## Authentication, RBAC & Session Persistence

- **User Roles:** `customer` (renter), `owner`, and `admin`. Users registering through Google OAuth receive the `customer` role by default.
- **Registration Form:** Requires Name, Email, Photo (direct image URL or imgbb upload), Password, and a link to `/login`.
- **Password Policy:** Minimum 6 characters with at least one uppercase letter and one lowercase letter. Surface validation errors immediately via clear inline feedback or toast notifications.
- **Auth Notifications:** Display a toast or alert confirmation after successful login or registration.
- **Auth Scope:** Keep authentication focused on Email/Password and Google OAuth; do not add email verification or forgot-password flows.
- **Reload & Guard Stability:** Hard-reloading any public or private route must never fail or 404. Authenticated users reloading a private route must never be bounced to `/login`—always await full session hydration before evaluating auth or role guards.
- **Access Control:** Enforce role checks across both client route guards and backend API requests so each role can only access its authorized views and operations.

## Application Routes & Functional Scope

### Global Shell & System Routes
- Persistent **Navbar**, dynamic page content, and **Footer** (use the current **X** logo for social links).
- Provide dedicated loading and fallback UI via `loading.tsx`, `error.tsx`, and `not-found.tsx`.

### Public Routes
- **Home (`/`):**
  - **Navbar:** Brand logo and name, Home, All Equipment, optional informational links (About Us, Contact Us, How It Works), and auth controls (Login/Register for guests; Dashboard/Logout for authenticated users).
  - **Banner** *(Framer Motion)*: High-resolution hero visual, clear value proposition headline, and concise description.
  - **Featured Equipment** *(Framer Motion)*: 6 approved items queried using MongoDB `.limit(6)` in uniform cards. Selecting *View Details* navigates unauthenticated users to `/login` and signed-in users to `/equipment/[id]`.
  - **Categories** *(Framer Motion)*: Construction Equipment, Photography Equipment, Vehicles & Transportation, Agriculture Equipment, Electronics, and Event Equipment.
  - **Why Choose Us:** Highlights competitive pricing, verified owners, flexible rental periods, and secure Stripe payments.
  - **Customer Reviews:** At least 4 reviews displaying customer name, rating, and feedback.
  - **Additional Landing Sections:** Include at least 2 supporting sections (e.g., How It Works, Recently Added / Popular Equipment, Trusted Equipment Owners).
- **All Equipment (`/equipment`):**
  - Responsive 3-column grid of approved listings displaying Image, Name, Category, Rental Price, Rental Type, Location, Availability Status, and *View Details* action.
  - **Server-Side Search, Filtering & Sorting:**
    - Search by Equipment Name/Title, Location, and Category.
    - Filter by Category, Rental Type (`Daily`, `Weekly`, `Monthly`), Price Range, and Availability.
    - Sort by Price Low → High, Price High → Low, and Recently Added.
- **Authentication (`/login`, `/register`):** Email/Password forms, Google OAuth, and cross-navigation links between login and registration.

### Private Routes
- **Equipment Details (`/equipment/[id]`):**
  - Displays Name, Description, Category, Rental Price, Rental Type, Location, Available Quantity, Image, Owner Information, and Rental Terms & Conditions.
  - **Favorites:** Persist add/remove favorite actions in MongoDB and keep them synchronized with the Customer Dashboard.
  - **Booking & Checkout Flow:** *Book Now* opens a modal collecting Rental Start Date, Rental End Date, Required Quantity, Contact Number, Delivery Address, and Additional Notes. Computes total cost from duration × quantity, verifies available stock, and redirects to **Stripe Checkout**.
  - **Payment Confirmation:** Upon successful Stripe payment, updates booking payment status, records transaction details in the `payments` collection, and directs the user to a Payment Success confirmation page.
- **Customer Dashboard:**
  - **My Rentals:** Tabular view of Equipment Name, Rental Start Date, Rental End Date, Booking Date, Total Amount, Payment Status, and Booking Status.
  - **Favorites:** Saved items table with *View Details* and *Remove Favorite* actions.
  - **Profile:** Shared account settings page across all roles to view and update Name, Email, Profile Image, Phone Number, and Address.
- **Owner Dashboard:**
  - **Analytics Overview:** Data visualizations and KPIs aggregated from the owner's listings, bookings, and payments (total listed equipment, completed rentals, total earnings, and monthly earnings).
  - **Add Equipment:** Form capturing Name, Description, Category (dropdown), Location, Rental Price, Rental Type (`Daily`/`Weekly`/`Monthly`), Available Quantity, Condition, Brand, Model, Image upload via **imgbb**, Rental Terms & Conditions, default `Pending` status, and Owner Information.
  - **My Equipment:** Management table showing Name, Category, Rental Price, Available Quantity, and Status, with Update, Delete, and View Details actions.
  - **My Equipment Rental:** Bookings table showing Customer Information, Equipment Information, Rental Duration, Required Quantity, Booking Amount, Payment Status, and Booking Status.
  - **My Profile:** Shared profile view and editor.
- **Admin Dashboard:**
  - **Analytics Overview:** Platform-wide charts and KPIs aggregated across `users`, `equipment`, `bookings`, and `payments` (total users, total equipment, total bookings, pending approvals, completed rentals, total revenue, and monthly booking trends).
  - **All Users:** User directory showing Name, Email, Role, and Registration Date, with backend-backed role updates (`customer`, `owner`, `admin`) and user management controls.
  - **All Equipment:** Moderation table displaying Status (`Pending`, `Approved`, `Rejected`) with Approve, Reject, Update, and Delete actions.
  - **All Rentals:** Platform-wide booking table showing Customer Information, Owner Information, Equipment Name, Rental Duration, Booking Amount, Payment Status, and Booking Status.
  - **My Profile:** Shared profile view and editor.

### UX Enhancements
- Support pagination on the All Equipment catalog and Booking History tables where appropriate.
- Support a Dark / Light theme toggle persisted in `localStorage`.

## UI & Design Standards

- Craft an original, cohesive visual system with strong color contrast, clean typography hierarchy, balanced spacing, and consistent alignment across all sections and pages.
- Standardize heading styles, button variants, and navbar branding across public and authenticated views.
- Enforce uniform image aspect ratios and equal-height, equal-width cards across every equipment grid.
- Ensure seamless responsiveness across mobile, tablet, and desktop viewports, including a full-width responsive dashboard layout with readable charts and profile controls.

## Security, Deployment & Repository Hygiene

- Store all API URLs, OAuth client settings, Stripe publishable keys, and imgbb credentials in environment variables (`.env.local`); never commit secrets or credentials.
- Whitelist required external image hosts (e.g., imgbb, Google user avatars) explicitly in `next.config.ts`.
- Verify zero CORS, 404, or 504 errors across local and production environments, with a clean initial render on all entry routes.
- Make small, atomic, well-scoped commits with clear descriptive messages as features are built.
- Keep `README.md` up to date with the project name, purpose, live deployment URL, core features, and key packages used.

## Agent Workflow, Skills & Continuous Documentation

- **Workspace Skills:** Read and apply relevant skills in `.agents/skills/` (currently `.agents/skills/frontend-design/SKILL.md`) before designing or refactoring UI.
- **Continuous `AGENTS.md` Updates:** Keep this file updated as routes, design conventions, architecture decisions, or engineering rules evolve (never remove the auto-managed `nextjs-agent-rules` or `nextjs-agent-upgrade` blocks at the top).
- **Commit Messages After Every Task:** Always provide a clear, meaningful Git commit message matching the repository's descriptive style after completing each task.
- **Code & Build Verification:** Before finishing changes, verify with `npx tsc --noEmit` (`npx.cmd` on Windows PowerShell), ESLint on modified/new files (following React Compiler rules such as avoiding synchronous `setState` inside `useEffect`), and `npm run build` (`npm.cmd`).
- **Frontend-First Development Phase:** Complete all remaining frontend pages and interactive user flows (checkout confirmation, dashboards, profile) using client-side state (`AppStoreProvider` + `localStorage` persistence) without building new backend/API endpoints until the frontend is complete; full backend API integration starts afterward.

## Established Rentora Design System & Patterns

- **Brand Palette:** Royal Purple `#301078` (`#230B5A` deep, `#4A1FA8` light), Signal Lime `#A7F000` (`#94D600` hover), Midnight Navy `#17113B`, Light Surface `#F5F5F8`, Dark Surface `#0E0A21`.
- **Typography:** `Outfit` (`font-heading`) for headings and display numbers (`tabular-nums`), `Inter` (`font-sans`) for body copy and controls.
- **Brand Attribution:** Primary marketplace brand is **Rentora** (`Rent Smart. Own Less.`), engineered and maintained by **UpperCodes IT Solution** (`Beyond Limits`, `uppercodes.com`).
- **Currency Standard:** Use **BDT (`৳`)** everywhere across UI, database records (`currency: "BDT"`), and Stripe Checkout (`currency: "bdt"`, smallest unit in poisha via `toStripeBdtAmount(amount) = Math.round(amount * 100)`, display via `formatBDT(amount)` in `src/lib/currency.ts`, e.g., `৳1,500` → `150000`). Never use USD (`$`).
- **Layout & Motion Conventions:**
  - Wrap public pages in `PublicShell` (`TopHeader`, sticky `SiteHeader`, `SiteFooter`) and container width `.rentora-container`.
  - Use Framer Motion (`framer-motion`) thoughtfully and always respect `useReducedMotion()`.
  - For split diagonal CTA banners using `.case-study-diagonal` on the right (`lg:col-span-7 lg:-ml-10 z-10`), extend the left visual/slider container past the diagonal seam (`lg:col-span-5 lg:-mr-24 z-0`) so no background triangle gap shows at desktop widths.

## Implementation Status

### Implemented Routes
- `/` — Full Rentora landing page (animated Hero slider, Stats strip, Categories, Featured Equipment, Live Booking Schedule & Plans, Why Choose Us & Haulage Planner, How It Works & Field Impact, Customer Reviews & Fleet Request).
- `/equipment` — All Equipment catalog with search, multi-facet filtering, sorting, pagination, grid/list toggle, favorites, and side-by-side comparison.
- `/equipment/[id]` — Private reload-safe equipment detail page with image gallery, technical specs, owner profile, rental terms, Favorites toggle, and Zod-validated Booking Modal with duration × quantity BDT math, live stock checks, and frontend-only Stripe Checkout completion.
- `/payment/success` — Reload-safe Payment Success confirmation receipt page backed by persisted `AppStoreProvider` bookings & BDT payment records (ready for backend Stripe verification hookup later).
- `/how-it-works` — Animated workflow guide with Renter/Owner Hero Dispatch Simulator, scroll-scrubbed 4-step timeline with interactive previews, live Booking Cost & Stock Simulator, 3-role Trust Architecture, categorized FAQ accordion, and 4-image CTA fleet slider.
- `/about` — Animated About Us page with scroll-parallax 3-photo hero mosaic, count-up impact counters, interactive Old Way vs Rentora comparison, Operating Standards, clickable 5-hub Regional Dispatch Network map, stewardship cards, UpperCodes studio showcase, and 4-image CTA fleet slider.
- `/contact` — Dispatch & Support page with compact hotline hero band, topic-aware React Hook Form + Zod inquiry form (with account autofill & ticket confirmation), copy-to-clipboard direct channels, UpperCodes technical desk, interactive 3-location Office & Yard directory, self-service shortcuts, and animated support FAQ.
- `/login` — Split-screen authentication page with Zod validation and real BetterAuth Email/Password + Google OAuth sign-in.
- `/register` — Split-screen registration page with Name, Email, Photo (server-proxied imgbb upload via `/api/upload/imgbb` or direct image URL with live preview), live password policy validation (6+ chars, uppercase & lowercase), real BetterAuth Email/Password + Google OAuth sign-up (`customer` default role), and `/login` link.
- `/api/auth/[...all]` — BetterAuth Catch-All Route Handler backed by MongoDB (`equipment_rental_db`, plural collections `users`, `sessions`, `accounts`, `verifications`) with Google OAuth, Email/Password (min 6 chars), `role: "customer"` default (`input: false`), dynamic multi-host `baseURL` (`localhost:3000` + `rentora-tools.vercel.app`), and `nextCookies()`.
- `/api/upload/imgbb` — Server-side imgbb image upload proxy keeping `IMAGE_BB_API_KEY` private.
- `/api/favorites`, `/api/stripe/checkout`, `/api/stripe/verify` — Server-side MongoDB Favorites persistence and Stripe Checkout session creation & verification routes.

### Upcoming Routes
- `/dashboard/customer`, `/dashboard/owner`, `/dashboard/admin` — Role-protected dashboards (rentals, favorites, analytics charts, equipment CRUD, moderation, user directory, shared profile).
