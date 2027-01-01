import type { EquipmentCategory } from "@/types";

export type InquiryTopicId =
  | "booking"
  | "fleet-quote"
  | "owner-onboarding"
  | "billing-tech";

export interface InquiryTopicMeta {
  id: InquiryTopicId;
  label: string;
  shortLabel: string;
  sla: string;
  routedDesk: string;
  helperText: string;
  contextFieldLabel: string;
  contextPlaceholder: string;
  messagePlaceholder: string;
}

export interface OfficeYard {
  id: string;
  name: string;
  badge: string;
  address: string;
  city: string;
  hours: string;
  phone: string;
  phoneHref: string;
  email: string;
  coordinatesLabel: string;
  mapsQuery: string;
  services: string[];
  image: string;
  imageAlt: string;
  pinX: number;
  pinY: number;
}

export interface SupportFaq {
  id: string;
  question: string;
  answer: string;
}

export const INQUIRY_TOPICS: InquiryTopicMeta[] = [
  {
    id: "booking",
    label: "Booking & Delivery",
    shortLabel: "Booking",
    sla: "Under 2 hrs",
    routedDesk: "Rentora Dispatch Desk",
    helperText:
      "Need help coordinating site delivery, updating dates, or checking a live reservation?",
    contextFieldLabel: "Booking Reference (Optional)",
    contextPlaceholder: "e.g. RNT-4821",
    messagePlaceholder:
      "Share your site address, delivery window, or booking question...",
  },
  {
    id: "fleet-quote",
    label: "Multi-Unit Fleet Quote",
    shortLabel: "Fleet Quote",
    sla: "Same business day",
    routedDesk: "Commercial Fleet Desk",
    helperText:
      "Sourcing multiple machines for a construction phase, shoot, or outdoor festival?",
    contextFieldLabel: "Target City / Site Location",
    contextPlaceholder: "e.g. Gazipur Industrial Belt or Purbachal Sector 4",
    messagePlaceholder:
      "List the machines, approximate dates, quantities, and site location...",
  },
  {
    id: "owner-onboarding",
    label: "List My Equipment",
    shortLabel: "Owner Onboarding",
    sla: "Within 4 hrs",
    routedDesk: "Owner Partnerships & Moderation",
    helperText:
      "Want to onboard your fleet, upgrade your account role to Owner, or check a Pending listing?",
    contextFieldLabel: "Fleet Size & Primary Sector",
    contextPlaceholder: "e.g. 6 construction units or 4 cinema kits",
    messagePlaceholder:
      "Tell us about your inventory, depot city, and rental availability...",
  },
  {
    id: "billing-tech",
    label: "Payments & Technical",
    shortLabel: "Billing & Tech",
    sla: "Under 2 hrs",
    routedDesk: "Stripe & UpperCodes Tech Support",
    helperText:
      "Questions about Stripe Checkout receipts, account sign-in, or dashboard access?",
    contextFieldLabel: "Stripe Receipt or Account Email",
    contextPlaceholder: "e.g. pi_3QxRentora... or your account email",
    messagePlaceholder:
      "Describe the payment receipt, account issue, or technical question...",
  },
];

export const RENTORA_CONTACT = {
  phone: "+880 1932-878112",
  phoneHref: "tel:+8801932878112",
  email: "rentals@rentora.com",
  emailHref: "mailto:rentals@rentora.com",
  supportHours: [
    { days: "Saturday – Thursday", hours: "8:00 AM – 9:00 PM BST", note: "Full Dispatch & Owner Desk" },
    { days: "Friday", hours: "10:00 AM – 6:00 PM BST", note: "Active Rental & Emergency Line" },
  ],
} as const;

export const OFFICE_YARDS: OfficeYard[] = [
  {
    id: "gulshan-hq",
    name: "Dhaka HQ & Dispatch Center",
    badge: "Headquarters",
    address: "UpperCodes HQ, Road 45, Gulshan-2, Dhaka 1212",
    city: "Dhaka",
    hours: "Sat–Thu, 9:00 AM – 7:00 PM BST",
    phone: "+880 1932-878112",
    phoneHref: "tel:+8801932878112",
    email: "rentals@rentora.com",
    coordinatesLabel: "23.7925° N, 90.4078° E",
    mapsQuery: "Gulshan+2+Dhaka+Bangladesh",
    services: [
      "Admin Listing Verification & Owner Onboarding",
      "Enterprise Multi-Unit Procurement Quotes",
      "UpperCodes Platform Engineering & Support",
    ],
    image: "/images/hero/rentora-hq-fleet-dispatch.jpg",
    imageAlt: "Rentora Dhaka HQ and Dispatch Center with staged excavator, electric scissor lift, telehandler, and mobile light tower",
    pinX: 52,
    pinY: 42,
  },
  {
    id: "tejgaon-depot",
    name: "Tejgaon Heavy Fleet Depot",
    badge: "Equipment Yard",
    address: "Plot 18, Tejgaon Industrial Area, Dhaka 1208",
    city: "Dhaka Industrial",
    hours: "Sat–Thu, 8:00 AM – 8:00 PM BST",
    phone: "+880 1819-665412",
    phoneHref: "tel:+8801819665412",
    email: "dispatch@rentora.com",
    coordinatesLabel: "23.7639° N, 90.3995° E",
    mapsQuery: "Tejgaon+Industrial+Area+Dhaka",
    services: [
      "Pre-Handover Heavy Equipment Inspections",
      "Low-Bed Trailer Dispatch for Dhaka & Gazipur",
      "Walk-In Renter & Owner Fleet Consultations",
    ],
    image: "/images/hero/auth-industrial.jpg",
    imageAlt: "Commercial machinery staged at Tejgaon heavy fleet depot",
    pinX: 46,
    pinY: 56,
  },
  {
    id: "chattogram-hub",
    name: "Chattogram Port Corridor Hub",
    badge: "Regional Hub",
    address: "Sector 3, Agrabad Commercial & CEPZ Link, Chattogram",
    city: "Chattogram",
    hours: "Sat–Thu, 8:30 AM – 7:30 PM BST",
    phone: "+880 1932-878112",
    phoneHref: "tel:+8801932878112",
    email: "chattogram@rentora.com",
    coordinatesLabel: "22.3249° N, 91.8123° E",
    mapsQuery: "Agrabad+Chattogram+Bangladesh",
    services: [
      "Telehandlers, Forklifts & Container Yard Gear",
      "Same-Day Coastal Industrial Corridor Haulage",
      "Dedicated Regional Owner Partner Check-In",
    ],
    image: "/images/equipment/telehandler.jpg",
    imageAlt: "Telehandler machine ready at Chattogram regional hub",
    pinX: 74,
    pinY: 72,
  },
];

export const SUPPORT_FAQS: SupportFaq[] = [
  {
    id: "contact-faq-response",
    question: "How quickly does the Rentora Dispatch Desk reply?",
    answer:
      "Active booking, Stripe billing, and technical inquiries receive a reply within 2 hours during operating hours (Saturday–Thursday, 8:00 AM–9:00 PM BST). Multi-unit commercial quotes are turned around the same business day.",
  },
  {
    id: "contact-faq-owner-role",
    question: "How can I request an Owner account upgrade to list machinery?",
    answer:
      "Register a standard Rentora account first, then send a message using the 'List My Equipment' tab above with your account email and fleet details. Platform admins review and update your role directly from the Admin Dashboard.",
  },
  {
    id: "contact-faq-delivery",
    question: "Can Rentora coordinate haulage for multiple machines to one site?",
    answer:
      "Yes. Choose 'Multi-Unit Fleet Quote' in the form above, include your target city or industrial zone, required units, and dates. Our coordination desk matches verified owners holding open stock along your corridor.",
  },
  {
    id: "contact-faq-stripe",
    question: "Where do I find my Stripe receipt or booking reference?",
    answer:
      "Signed-in renters can view every booking reference, payment status, and paid amount inside the Customer Dashboard under My Rentals. If you need an additional invoice copy, include your Booking Reference in the Billing & Tech tab.",
  },
];

export const QUOTE_CATEGORIES: EquipmentCategory[] = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
];
