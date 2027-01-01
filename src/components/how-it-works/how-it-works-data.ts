export type JourneyRole = "renter" | "owner";

export interface DispatchStagePreview {
  step: string;
  shortTitle: string;
  title: string;
  statusLabel: string;
  statusTone: "lime" | "emerald" | "purple";
  image: string;
  imageAlt: string;
  summary: string;
  metaLeft: string;
  metaRight: string;
  checklist: string[];
}

export interface WorkflowStepItem {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  actionLabel: string;
  actionHref: string;
  previewType:
    | "renter-search"
    | "renter-inspect"
    | "renter-checkout"
    | "renter-handover"
    | "owner-list"
    | "owner-approve"
    | "owner-booking"
    | "owner-payout";
}

export interface TrustRoleNode {
  id: "renter" | "platform" | "owner";
  roleTitle: string;
  badge: string;
  headline: string;
  points: string[];
}

export type FaqCategory = "All" | "Renting" | "Payments" | "Listing Gear" | "Handover";

export interface FaqEntry {
  id: string;
  category: Exclude<FaqCategory, "All">;
  question: string;
  answer: string;
}

export const HERO_COPY: Record<
  JourneyRole,
  {
    headlineTop: string;
    headlineAccent: string;
    description: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    backdropImage: string;
    backdropAlt: string;
    highlights: { value: string; label: string }[];
  }
> = {
  renter: {
    headlineTop: "From catalog search",
    headlineAccent: "to active jobsite.",
    description:
      "Compare admin-approved equipment across six sectors, calculate exact multi-day costs up front, and lock your dates through Stripe Checkout.",
    primaryCta: { label: "Browse All Equipment", href: "/equipment" },
    secondaryCta: { label: "Try Cost Calculator", href: "#cost-simulator" },
    backdropImage: "/images/hero/case-study-contractor.jpg",
    backdropAlt: "Site supervisor coordinating Rentora heavy equipment delivery",
    highlights: [
      { value: "4 steps", label: "Search to site handover" },
      { value: "Live stock", label: "Verified before payment" },
      { value: "Stripe", label: "Protected checkout & receipts" },
    ],
  },
  owner: {
    headlineTop: "Turn idle machinery",
    headlineAccent: "into steady revenue.",
    description:
      "Publish listings with imgbb photos and custom rental terms, pass quick admin verification, and track bookings and monthly earnings in one dashboard.",
    primaryCta: { label: "Register as Owner", href: "/register" },
    secondaryCta: { label: "See Owner Steps", href: "#workflow-steps" },
    backdropImage: "/images/hero/auth-industrial.jpg",
    backdropAlt: "Commercial equipment depot ready for Rentora fleet listings",
    highlights: [
      { value: "imgbb", label: "Fast photo uploads" },
      { value: "Pending → Live", label: "Admin moderation gate" },
      { value: "Full control", label: "Set rates, stock & terms" },
    ],
  },
};

export const DISPATCH_STAGES: Record<JourneyRole, DispatchStagePreview[]> = {
  renter: [
    {
      step: "01",
      shortTitle: "Filter Catalog",
      title: "Search approved listings by city & rate",
      statusLabel: "3 units open",
      statusTone: "emerald",
      image: "/images/equipment/excavator-20t.jpg",
      imageAlt: "CAT 320GC 20-Ton Excavator staged for rental",
      summary:
        "Narrow results by category, Daily/Weekly/Monthly rate, location hub, and real-time stock count.",
      metaLeft: "Dhaka • Construction Equipment",
      metaRight: "৳15,000 / day",
      checklist: [
        "Only Admin-Approved equipment appears in catalog",
        "Compare specs side by side before choosing",
      ],
    },
    {
      step: "02",
      shortTitle: "Inspect & Save",
      title: "Check condition, owner profile & terms",
      statusLabel: "Saved to Favorites",
      statusTone: "lime",
      image: "/images/categories/photography.jpg",
      imageAlt: "6K Cinema camera kit with lenses and LED rig",
      summary:
        "Review equipment condition grade, available quantity, and owner handover terms—or save to Favorites.",
      metaLeft: "LensCraft Studios • Verified Owner",
      metaRight: "4.9 rating",
      checklist: [
        "Favorites sync across your Customer Dashboard",
        "Clear terms displayed prior to booking modal",
      ],
    },
    {
      step: "03",
      shortTitle: "Stripe Checkout",
      title: "Lock dates & pay with live cost math",
      statusLabel: "Stripe Verified",
      statusTone: "purple",
      image: "/images/equipment/scissor-lift.jpg",
      imageAlt: "Battery electric scissor lift inside warehouse",
      summary:
        "Select start/end dates, required quantity, and delivery address. Stock is checked before Stripe opens.",
      metaLeft: "5 days × 2 units • Verified Stock",
      metaRight: "৳65,000 total",
      checklist: [
        "Duration × quantity calculated automatically",
        "Transaction saved straight to Payment History",
      ],
    },
    {
      step: "04",
      shortTitle: "Site Handover",
      title: "Receive gear & track in My Rentals",
      statusLabel: "Dispatched",
      statusTone: "lime",
      image: "/images/equipment/telehandler.jpg",
      imageAlt: "Telehandler machine arriving on commercial worksite",
      summary:
        "Coordinate delivery or depot pickup with the owner while monitoring status and receipts online.",
      metaLeft: "Ref #RNT-4821 • Paid",
      metaRight: "Active Rental",
      checklist: [
        "Live payment & booking status inside My Rentals",
        "Digital receipt and rental timeline always accessible",
      ],
    },
  ],
  owner: [
    {
      step: "01",
      shortTitle: "Upload Gear",
      title: "Add specs, photos & daily/weekly rates",
      statusLabel: "Draft Ready",
      statusTone: "purple",
      image: "/images/equipment/tower-light.jpg",
      imageAlt: "Portable commercial LED light tower for jobsite and events",
      summary:
        "Submit brand, model, condition, available quantity, imgbb images, and rental terms from Owner Dashboard.",
      metaLeft: "Owner Dashboard • Add Equipment",
      metaRight: "imgbb Hosted",
      checklist: [
        "Define Daily, Weekly, or Monthly pricing tiers",
        "New submissions enter Pending review automatically",
      ],
    },
    {
      step: "02",
      shortTitle: "Admin Review",
      title: "Platform verification before publishing",
      statusLabel: "Approved Live",
      statusTone: "emerald",
      image: "/images/equipment/cinema-drone.jpg",
      imageAlt: "Heavy-lift cinema drone inspected for marketplace listing",
      summary:
        "Rentora admins verify specs, condition clarity, and imagery so renters book with confidence.",
      metaLeft: "Status: Pending → Approved",
      metaRight: "Marketplace Live",
      checklist: [
        "Verified listings appear in catalog & search filters",
        "Edit pricing or stock counts anytime from My Equipment",
      ],
    },
    {
      step: "03",
      shortTitle: "Receive Bookings",
      title: "Get paid orders with site contact info",
      statusLabel: "Stripe Paid",
      statusTone: "lime",
      image: "/images/categories/construction.jpg",
      imageAlt: "Construction fleet deployed on customer jobsite",
      summary:
        "Every confirmed booking includes renter contact number, delivery address, dates, and required quantity.",
      metaLeft: "My Equipment Rental • Confirmed",
      metaRight: "Stock Auto-Synced",
      checklist: [
        "No double-booking thanks to available stock checks",
        "View delivery notes & duration in one clean table",
      ],
    },
    {
      step: "04",
      shortTitle: "Track Earnings",
      title: "Monitor payouts & monthly fleet analytics",
      statusLabel: "+28% MoM",
      statusTone: "lime",
      image: "/images/categories/vehicles.jpg",
      imageAlt: "Commercial fleet vehicles and telehandlers at depot",
      summary:
        "Review completed rentals, total earnings, and monthly revenue charts inside your Owner Analytics hub.",
      metaLeft: "Owner Analytics • Verified Ledger",
      metaRight: "৳432,000 Earned",
      checklist: [
        "Aggregated charts from bookings and Stripe payments",
        "Scale your fleet with repeat commercial renters",
      ],
    },
  ],
};

export const WORKFLOW_STEPS: Record<JourneyRole, WorkflowStepItem[]> = {
  renter: [
    {
      id: "renter-search",
      step: "01",
      title: "Search & Filter Verified Inventory",
      subtitle: "Find exact machines without cold-calling yards",
      description:
        "Start in the Rentora catalog where every listing is pre-screened by platform admins. Combine keyword search with filters for category, city hub, rental type, price ceiling, and live availability.",
      highlights: [
        "Six dedicated sectors: Construction, Photography, Vehicles, Agriculture, Electronics, Events",
        "Sort instantly by price low-to-high, high-to-low, or recently added",
        "Compare up to three machines side by side before opening details",
      ],
      actionLabel: "Open Equipment Catalog",
      actionHref: "/equipment",
      previewType: "renter-search",
    },
    {
      id: "renter-inspect",
      step: "02",
      title: "Inspect Specs, Owner Info & Save Favorites",
      subtitle: "Know the condition and terms before committing",
      description:
        "Sign in with email/password or Google OAuth to open full equipment detail pages. Review brand, model, condition grade, live quantity on hand, verified owner details, and rental terms.",
      highlights: [
        "Bookmark shortlist options to Favorites—synced directly to MongoDB",
        "Transparent condition ratings (Like New, Excellent, Heavy-Duty Ready)",
        "Clear owner location and handover policies listed up front",
      ],
      actionLabel: "Sign In to Save Gear",
      actionHref: "/login",
      previewType: "renter-inspect",
    },
    {
      id: "renter-checkout",
      step: "03",
      title: "Select Dates, Verify Stock & Pay on Stripe",
      subtitle: "Exact cost math with zero surprise charges",
      description:
        "Click Book Now to enter rental start and end dates, required quantity, phone number, delivery address, and site notes. Rentora verifies available stock and opens Stripe Checkout to finalize payment.",
      highlights: [
        "Automatic total calculation based on duration × quantity",
        "Stock validation prevents overbooking before payment starts",
        "Instant redirect to Payment Success with saved transaction record",
      ],
      actionLabel: "Try the Cost Estimator",
      actionHref: "#cost-simulator",
      previewType: "renter-checkout",
    },
    {
      id: "renter-handover",
      step: "04",
      title: "Coordinate Handover & Manage My Rentals",
      subtitle: "Every receipt and booking status in one place",
      description:
        "Once Stripe confirms payment, your booking status updates automatically and appears inside your Customer Dashboard. Coordinate site delivery or pickup with the owner and track return dates cleanly.",
      highlights: [
        "View rental start/end dates, booking date, payment status, and booking status",
        "Access saved Favorites and profile details across every device",
        "Consistent payment trail stored in the platform payments ledger",
      ],
      actionLabel: "Go to Catalog",
      actionHref: "/equipment",
      previewType: "renter-handover",
    },
  ],
  owner: [
    {
      id: "owner-list",
      step: "01",
      title: "Publish Your Equipment with imgbb Media",
      subtitle: "Create a structured listing in minutes",
      description:
        "Open Add Equipment inside your Owner Dashboard. Enter machine name, category, brand, model, condition, location, available quantity, Daily/Weekly/Monthly rate, rental terms, and upload crisp photos via imgbb.",
      highlights: [
        "Fast imgbb image hosting ensures sharp catalog cards everywhere",
        "Specify exact stock quantities and custom rental terms",
        "New equipment automatically enters Pending moderation status",
      ],
      actionLabel: "Create Owner Account",
      actionHref: "/register",
      previewType: "owner-list",
    },
    {
      id: "owner-approve",
      step: "02",
      title: "Pass Admin Quality & Safety Moderation",
      subtitle: "Verification that builds renter trust",
      description:
        "Rentora administrators inspect incoming Pending listings to verify completeness, pricing clarity, and image quality. Once marked Approved, your equipment goes live across public search and featured sections.",
      highlights: [
        "Clear Pending, Approved, and Rejected status badges in My Equipment",
        "Update rates, availability, or specs anytime as your fleet evolves",
        "Verified listings earn higher conversion from commercial crews",
      ],
      actionLabel: "Explore Live Listings",
      actionHref: "/equipment",
      previewType: "owner-approve",
    },
    {
      id: "owner-booking",
      step: "03",
      title: "Receive Confirmed, Paid Rental Orders",
      subtitle: "No chasing deposits or unverified inquiries",
      description:
        "When a customer completes Stripe Checkout, the reservation lands in your My Equipment Rental table complete with customer contact details, delivery address, requested quantity, and paid amount.",
      highlights: [
        "Pre-paid via Stripe before you schedule dispatch or handover",
        "See customer phone, address, duration, and special notes clearly",
        "Stock checks keep your fleet schedule accurate automatically",
      ],
      actionLabel: "Sign In as Owner",
      actionHref: "/login",
      previewType: "owner-booking",
    },
    {
      id: "owner-payout",
      step: "04",
      title: "Track Earnings & Utilization Analytics",
      subtitle: "Real revenue visibility for your fleet",
      description:
        "Your Owner Dashboard aggregates live KPIs across your listings, bookings, and Stripe payments—showing total listed equipment, completed rentals, total earnings, and monthly revenue charts.",
      highlights: [
        "Interactive charts built directly from verified booking & payment records",
        "Identify top-performing categories and peak rental months",
        "Reinvest earnings or expand inventory from one workspace",
      ],
      actionLabel: "Register Your Fleet",
      actionHref: "/register",
      previewType: "owner-payout",
    },
  ],
};

export const TRUST_ROLE_NODES: TrustRoleNode[] = [
  {
    id: "renter",
    roleTitle: "Customer (Renter)",
    badge: "Browse & Book",
    headline: "Zero guesswork from quote to site",
    points: [
      "Upfront daily, weekly, and monthly pricing",
      "Real stock verification prior to Stripe payment",
      "Saved Favorites and booking receipts in dashboard",
    ],
  },
  {
    id: "platform",
    roleTitle: "Rentora Core",
    badge: "Admin + Stripe",
    headline: "Verified listings & protected payments",
    points: [
      "Every listing reviewed by Admin (Pending → Approved)",
      "Role-based JWT & BetterAuth route protection",
      "Automated Stripe Checkout & transaction logging",
    ],
  },
  {
    id: "owner",
    roleTitle: "Equipment Owner",
    badge: "List & Earn",
    headline: "Paid bookings & full fleet analytics",
    points: [
      "Structured listing forms with imgbb media upload",
      "Full renter contact & delivery address after payment",
      "Monthly earnings charts and inventory controls",
    ],
  },
];

export const FAQ_CATEGORIES: FaqCategory[] = [
  "All",
  "Renting",
  "Payments",
  "Listing Gear",
  "Handover",
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    id: "faq-account-required",
    category: "Renting",
    question: "Can I browse equipment without creating an account?",
    answer:
      "Yes. Anyone can browse the homepage, search the full All Equipment catalog, and compare rates or availability. You only need to sign in (with Email/Password or Google) when opening full equipment details, saving Favorites, or booking a rental.",
  },
  {
    id: "faq-cost-calculation",
    category: "Payments",
    question: "How is my total rental price calculated before checkout?",
    answer:
      "Rentora multiplies the equipment's rental rate by your selected rental duration and required quantity, then verifies that enough stock is available for those dates. The full total is shown clearly inside the booking modal before you are redirected to Stripe Checkout.",
  },
  {
    id: "faq-stripe-security",
    category: "Payments",
    question: "How are online payments processed and recorded?",
    answer:
      "All online bookings are settled securely through Stripe Checkout. As soon as payment succeeds, Rentora updates your booking payment status, records the transaction in the payments ledger, and sends you to a Payment Success confirmation page.",
  },
  {
    id: "faq-owner-approval",
    category: "Listing Gear",
    question: "Why do new equipment listings start with a Pending status?",
    answer:
      "Every listing submitted by an equipment owner enters Pending status first so Rentora administrators can verify machine specifications, condition descriptions, pricing clarity, and photos. Once approved, it appears immediately in public search and catalog views.",
  },
  {
    id: "faq-delivery-pickup",
    category: "Handover",
    question: "How do delivery and site handover work after I book?",
    answer:
      "During booking, you provide your contact number, delivery address, and optional site notes. Once Stripe payment is confirmed, those details appear in the owner's My Equipment Rental view so both parties can coordinate scheduled site delivery or depot pickup.",
  },
  {
    id: "faq-rental-periods",
    category: "Renting",
    question: "Can I rent equipment by the day, week, or month?",
    answer:
      "Yes. Owners configure Daily, Weekly, and Monthly options depending on the machine class. You can filter the catalog by Rental Type and switch between durations to pick the most cost-effective plan for your project schedule.",
  },
  {
    id: "faq-role-switch",
    category: "Listing Gear",
    question: "How do I become an Equipment Owner on Rentora?",
    answer:
      "Create an account via Email/Password or Google OAuth. New accounts start with customer access, and platform administrators can assign owner privileges from the Admin Dashboard user directory so you can unlock Add Equipment and Owner Analytics.",
  },
  {
    id: "faq-favorites-sync",
    category: "Handover",
    question: "Where do my saved Favorites and booking history live?",
    answer:
      "Everything stays synchronized inside your personal dashboard. Customers have dedicated tabs for My Rentals (with dates, totals, payment status, and booking status), Favorites, and Profile settings—all preserved reliably across page reloads.",
  },
];
