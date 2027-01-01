# Rentora — Equipment Rental Platform (Client)

**Rent Smart. Own Less.**  
A modern multi-role equipment rental marketplace built with Next.js (App Router), TypeScript, Tailwind CSS, BetterAuth, Framer Motion, Recharts, and Stripe Checkout — engineered and maintained by **UpperCodes IT Solution**.

- **Live Site URL:** [https://rentora-tools.vercel.app](https://rentora-tools.vercel.app)

---

## Project Purpose

Rentora connects **Equipment Owners** with **Customers (Renters)** under **Admin** moderation to simplify commercial, industrial, studio, agricultural, electronics, and event equipment hiring. Owners publish inventory with transparent BDT (`৳`) Daily, Weekly, and Monthly rates; administrators review and approve submissions; and customers compare machines, save favorites, calculate live rental costs, pay securely via Stripe Checkout, and manage bookings from dedicated role-based dashboards.

---

## Core Features

### Public Marketplace Experience
- **Landing Page (`/`):** Animated 5-slide hero showcase (Framer Motion), marketplace KPI strip, 6 specialized equipment categories (`Construction Equipment`, `Photography Equipment`, `Vehicles & Transportation`, `Agriculture Equipment`, `Electronics`, `Event Equipment`), 6 Admin-approved Featured Equipment listings (with guest redirect to `/login`), Live Booking Schedule & Flexible Plans, Why Choose Us & Site Haulage Planner, 4-Step How It Works, Customer Reviews, and Custom Fleet Request form.
- **All Equipment Catalog (`/equipment`):** Responsive 3-column grid & list toggle, search (equipment name, location, category, brand/model), multi-facet filtering (Category, Rental Type, BDT Price Range, Availability, Condition, Location), sorting (Recently Added, Price Low → High, Price High → Low, Highest Rated), URL query persistence, numbered pagination, Saved Searches, Favorites, and a visual side-by-side **Equipment Comparison Matrix** (`EquipmentCompareModal`).
- **Informational Pages:** Dedicated animated pages for **How It Works** (`/how-it-works`), **About Us** (`/about`), and **Contact & Dispatch Support** (`/contact`).
- **Global Shell & Accessibility:** Sticky Navbar with active states and mobile drawer, persistent Footer with current **X** branding, **Dark / Light Theme Toggle** persisted in `localStorage`, and custom `loading.tsx`, `error.tsx`, and `not-found.tsx` routes.

### Authentication & Role-Based Access Control (RBAC)
- **BetterAuth + MongoDB Adapter:** Email/Password registration and login alongside Google OAuth (assigning the `customer` role by default).
- **Registration (`/register`):** Name, Email, Profile Photo (server-proxied **imgbb** upload via `/api/upload/imgbb` or direct image URL with live preview), and live password policy enforcement (minimum 6 characters, at least one uppercase and one lowercase letter).
- **Reload-Safe Guards:** Private routes and role dashboards wait for full session hydration before evaluating redirects so hard-reloading never flashes 404s or bounces authenticated users to `/login`.

### Private Booking, Payments & Role Dashboards
- **Equipment Details (`/equipment/[id]`):** Gallery viewer, technical specifications, verified owner contact card, rental terms, Favorites toggle, live stock capacity bar, and Zod-validated **Booking Modal** calculating `duration × quantity` in BDT (`৳`) with stock verification and **Stripe Checkout** (`currency: "bdt"` in poisha).
- **Payment Success (`/payment/success`):** Reload-safe confirmation receipt with booking reference, BDT payment breakdown, Stripe transaction ID, printable summary, and direct dashboard navigation.
- **Customer Dashboard (`/dashboard/customer/*`):**
  - **My Rentals:** Paginated booking history table with status tabs, search, payment & booking badges, and receipt links.
  - **Favorites:** Saved equipment table with *View Details* and *Remove* actions.
  - **My Profile:** Shared profile settings editor with imgbb avatar upload.
- **Owner Dashboard (`/dashboard/owner/*`):**
  - **Analytics Overview:** BDT earnings & monthly bookings KPIs with interactive Recharts visualizations and fleet sector mix.
  - **Add Equipment:** Full Zod-validated listing form with imgbb photo upload, live card preview, and default `Pending` moderation status.
  - **My Equipment:** Paginated inventory management table with *Update*, *View Details*, and *Delete* controls.
  - **My Equipment Rental:** Incoming customer bookings table with status management and pagination.
  - **My Profile:** Shared profile editor.
- **Admin Dashboard (`/dashboard/admin/*`):**
  - **Analytics Overview:** Platform-wide KPIs (`Total Users`, `Total Equipment`, `Total Bookings`, `Pending Approvals`, `Completed Rentals`, `Total Revenue`), Recharts revenue & booking trend charts, role mix, and quick moderation queue.
  - **All Users:** Paginated user directory with live role updates (`customer`, `owner`, `admin`) and user management.
  - **All Equipment:** Moderation queue (`Pending`, `Approved`, `Rejected`) with *Approve*, *Reject*, *Update*, *View Details*, and *Delete* actions.
  - **All Rentals:** Platform-wide rental ledger across customers and owners with pagination and status oversight.
  - **My Profile:** Shared profile editor.

---

## Tech Stack & Key Packages

| Category | Packages Used |
| --- | --- |
| **Framework & Language** | `next` (`16.5.3` App Router), `react` (`19.3.1`), `react-dom`, `typescript` (`strict: true`) |
| **Styling & UI Components** | `tailwindcss` (`4.3.3`), `@tailwindcss/turbopack`, `@base-ui/react`, `shadcn`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css` |
| **Motion & Theme** | `framer-motion`, `next-themes` |
| **Data Visualization** | `recharts` |
| **Forms & Validation** | `react-hook-form`, `@hookform/resolvers`, `zod` |
| **Authentication & Database** | `better-auth`, `@better-auth/mongo-adapter`, `mongodb` |
| **Data Fetching & Notifications** | `@tanstack/react-query`, `axios`, `sonner`, `sweetalert2`, `date-fns` |

---

## Environment Variables

Create a `.env.local` file in the project root (never commit secrets):

```env
# Database & BetterAuth
MONGODB_URI=your_mongodb_connection_string
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret

# Media Upload (server-only via /api/upload/imgbb)
IMAGE_BB_API_KEY=your_imgbb_api_key

# Payments (Stripe BDT)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...

# Express Backend API (Phase 2 Integration)
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev

# 3. Type-check and build for production
npx tsc --noEmit
npm run lint
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore Rentora.
