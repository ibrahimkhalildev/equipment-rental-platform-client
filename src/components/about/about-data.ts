import type { EquipmentCategory } from "@/types";

export interface ImpactMetric {
  id: string;
  target: number;
  suffix: string;
  label: string;
  detail: string;
}

export interface ComparisonRow {
  topic: string;
  traditional: string;
  rentora: string;
}

export interface OperatingPrinciple {
  id: string;
  title: string;
  description: string;
  metric: string;
}

export interface DispatchHub {
  id: string;
  name: string;
  region: string;
  eta: string;
  activeUnits: number;
  verifiedOwners: number;
  summary: string;
  topCategories: EquipmentCategory[];
  featuredImage: string;
  featuredAlt: string;
  mapX: number; // percentage 0..100 for stylized hub network diagram
  mapY: number;
}

export interface StewardProfile {
  initials: string;
  name: string;
  role: string;
  focus: string;
  location: string;
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    id: "listings",
    target: 163,
    suffix: "+",
    label: "Admin-Vetted Listings",
    detail: "Active gear across six commercial categories",
  },
  {
    id: "bookings",
    target: 412,
    suffix: "+",
    label: "Tracked Bookings",
    detail: "Verified from schedule lock to return",
  },
  {
    id: "members",
    target: 248,
    suffix: "+",
    label: "Renters & Fleet Owners",
    detail: "Contractors, studios, warehouses & depots",
  },
  {
    id: "ontime",
    target: 98,
    suffix: "%",
    label: "On-Time Handovers",
    detail: "Coordinated across regional dispatch zones",
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    topic: "Pricing & Quotes",
    traditional: "Days of phone calls and inconsistent broker quotes with surprise fees.",
    rentora: "Transparent Daily, Weekly, and Monthly rates calculated before payment.",
  },
  {
    topic: "Stock Availability",
    traditional: "Verbal promises that lead to double-bookings on project morning.",
    rentora: "Live quantity validation prevents checkout when units are unavailable.",
  },
  {
    topic: "Listing Quality",
    traditional: "Unverified classifieds with outdated specs and missing terms.",
    rentora: "Every owner submission passes Admin moderation (Pending → Approved).",
  },
  {
    topic: "Payments & Receipts",
    traditional: "Manual cash transfers and paper slips that are hard to audit.",
    rentora: "Stripe Checkout writes automatic transaction records to your dashboard.",
  },
  {
    topic: "Fleet Utilization",
    traditional: "Owned machinery sits idle between contracts earning zero return.",
    rentora: "Owners publish gear with imgbb photos and monitor monthly revenue charts.",
  },
];

export const OPERATING_PRINCIPLES: OperatingPrinciple[] = [
  {
    id: "inspected-first",
    title: "Approved Before Published",
    description:
      "No listing appears in public search until Rentora administrators verify machine details, condition grade, photos, and clear rental terms.",
    metric: "100% Moderated",
  },
  {
    id: "transparent-math",
    title: "Upfront Duration Math",
    description:
      "Renters see exact duration × quantity totals before opening Stripe Checkout—eliminating negotiation friction and billing disputes.",
    metric: "Zero Hidden Fees",
  },
  {
    id: "dual-sided",
    title: "Built for Both Sides",
    description:
      "Dedicated workspaces give Customers booking clarity, Owners revenue analytics, and Admins platform-wide moderation control.",
    metric: "3 Role Portals",
  },
  {
    id: "reliable-access",
    title: "Own Less, Deliver More",
    description:
      "Teams access heavy construction gear, 6K cinema rigs, tractors, and event towers right when schedules demand them—without locking up capital.",
    metric: "6 Core Sectors",
  },
];

export const DISPATCH_HUBS: DispatchHub[] = [
  {
    id: "dhaka",
    name: "Dhaka Metro Hub",
    region: "Tejgaon, Banani & Dhanmondi",
    eta: "2–4 hrs dispatch",
    activeUnits: 58,
    verifiedOwners: 14,
    summary:
      "Our densest inventory network covering commercial construction pads, film production houses, and corporate event venues across central Dhaka.",
    topCategories: [
      "Construction Equipment",
      "Photography Equipment",
      "Event Equipment",
    ],
    featuredImage: "/images/categories/construction.jpg",
    featuredAlt: "Heavy construction machines staged in Dhaka Metro Hub",
    mapX: 48,
    mapY: 46,
  },
  {
    id: "gazipur",
    name: "Gazipur Industrial Belt",
    region: "Tongi, Joydebpur & Savar",
    eta: "Same-day haulage",
    activeUnits: 42,
    verifiedOwners: 11,
    summary:
      "Heavy earthmoving fleets, electric scissor lifts, and warehouse handling gear supporting manufacturing plants and industrial expansions.",
    topCategories: [
      "Construction Equipment",
      "Vehicles & Transportation",
      "Electronics",
    ],
    featuredImage: "/images/equipment/scissor-lift.jpg",
    featuredAlt: "Electric scissor lift deployed at Gazipur industrial warehouse",
    mapX: 52,
    mapY: 31,
  },
  {
    id: "chattogram",
    name: "Chattogram Port Corridor",
    region: "Agrabad, CEPZ & Sitakunda",
    eta: "Same-day dispatch",
    activeUnits: 31,
    verifiedOwners: 8,
    summary:
      "High-capacity telehandlers, forklifts, and heavy-duty power units serving logistics yards, port contractors, and coastal infrastructure.",
    topCategories: [
      "Vehicles & Transportation",
      "Construction Equipment",
      "Electronics",
    ],
    featuredImage: "/images/equipment/telehandler.jpg",
    featuredAlt: "Telehandler ready along Chattogram industrial corridor",
    mapX: 74,
    mapY: 72,
  },
  {
    id: "narayanganj",
    name: "Narayanganj & Purbachal",
    region: "Fatullah, Rupganj & New Town",
    eta: "3–5 hrs dispatch",
    activeUnits: 19,
    verifiedOwners: 6,
    summary:
      "Rapid-response earthmoving, mobile LED lighting towers, and site generators supporting fast-growing residential and road projects.",
    topCategories: [
      "Construction Equipment",
      "Event Equipment",
      "Electronics",
    ],
    featuredImage: "/images/equipment/tower-light.jpg",
    featuredAlt: "Mobile LED tower light supporting Purbachal night works",
    mapX: 60,
    mapY: 54,
  },
  {
    id: "north-agri",
    name: "Bogura & Rajshahi Agri Zone",
    region: "Northern Agricultural Corridor",
    eta: "Next-morning delivery",
    activeUnits: 13,
    verifiedOwners: 5,
    summary:
      "Seasonal 4WD utility tractors, harvesters, and precision sprayers available on flexible weekly and monthly Rentora contracts.",
    topCategories: [
      "Agriculture Equipment",
      "Vehicles & Transportation",
      "Electronics",
    ],
    featuredImage: "/images/categories/agriculture.jpg",
    featuredAlt: "Modern agricultural tractor in northern Bangladesh farmland",
    mapX: 28,
    mapY: 36,
  },
];

export const STEWARD_PROFILES: StewardProfile[] = [
  {
    initials: "IK",
    name: "Ibrahim Khalil",
    role: "Platform Architect & Admin Lead",
    focus: "Marketplace architecture, BetterAuth RBAC security, and listing quality standards at UpperCodes.",
    location: "Gulshan-2, Dhaka",
  },
  {
    initials: "TI",
    name: "Tariqul Islam",
    role: "Heavy Fleet Partner Advisor",
    focus: "Guides equipment inspection checklists, haulage zones, and multi-unit construction scheduling.",
    location: "Tejgaon Industrial Area, Dhaka",
  },
  {
    initials: "SC",
    name: "Sadia Chowdhury",
    role: "Studio & Media Gear Partner",
    focus: "Champions calibration standards and rapid turnaround workflows for cinema, drone, and lighting kits.",
    location: "Dhanmondi 27, Dhaka",
  },
];

export const ABOUT_CTA_SLIDES = [
  {
    id: "about-excavator",
    src: "/images/hero/hero-excavator.jpg",
    alt: "Commercial hydraulic excavator staged on an active construction site",
    label: "CAT 320GC Excavator",
    category: "Construction",
  },
  {
    id: "about-drone",
    src: "/images/equipment/cinema-drone.jpg",
    alt: "Heavy-lift carbon-fiber 8-rotor electric cinema drone on flight case",
    label: "8-Rotor Cinema Drone",
    category: "Electronics & Aerial",
  },
  {
    id: "about-agriculture",
    src: "/images/categories/agriculture.jpg",
    alt: "High-horsepower agricultural tractor operating on farmland track",
    label: "4WD Utility Tractor",
    category: "Agriculture",
  },
  {
    id: "about-event",
    src: "/images/categories/event.jpg",
    alt: "Commercial event lighting truss and mobile power setup",
    label: "Event Lighting & Truss",
    category: "Event Equipment",
  },
];
