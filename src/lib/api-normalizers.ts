import { normalizeUserRole, type PaginationMeta } from "@/lib/api-config";
import type {
  AdminAnalytics,
  AvailabilityStatus,
  Booking,
  BookingStatus,
  CategoryMeta,
  Equipment,
  EquipmentCategory,
  EquipmentStatus,
  MonthlyMetric,
  OwnerAnalytics,
  PaymentRecord,
  PaymentStatus,
  RentalType,
  Review,
  UserProfile,
} from "@/types";

type UnknownRecord = Record<string, unknown>;

function asRecord(val: unknown): UnknownRecord {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as UnknownRecord)
    : {};
}

function asString(val: unknown, fallback = ""): string {
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  return fallback;
}

function asNumber(val: unknown, fallback = 0): number {
  const n = typeof val === "number" ? val : Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function formatDateOnly(val: unknown): string {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (typeof val === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
    return val;
  }
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

const VALID_CATEGORIES = new Set<EquipmentCategory>([
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
]);

function normalizeCategory(val: unknown): EquipmentCategory {
  const s = asString(val);
  if (VALID_CATEGORIES.has(s as EquipmentCategory)) {
    return s as EquipmentCategory;
  }
  return "Construction Equipment";
}

function normalizeRentalType(val: unknown): RentalType {
  const s = asString(val);
  if (s === "Daily" || s === "Weekly" || s === "Monthly") return s;
  const lower = s.toLowerCase();
  if (lower === "weekly") return "Weekly";
  if (lower === "monthly") return "Monthly";
  return "Daily";
}

function normalizeEquipmentStatus(val: unknown): EquipmentStatus {
  const s = asString(val);
  if (s === "Pending" || s === "Approved" || s === "Rejected") return s;
  const lower = s.toLowerCase();
  if (lower === "approved") return "Approved";
  if (lower === "rejected") return "Rejected";
  return "Pending";
}

function normalizeAvailability(
  val: unknown,
  availableQuantity: number
): AvailabilityStatus {
  const s = asString(val);
  if (s === "Available" || s === "Limited" || s === "Unavailable") return s;
  if (availableQuantity <= 0) return "Unavailable";
  if (availableQuantity <= 2) return "Limited";
  return "Available";
}

function normalizeCondition(val: unknown): Equipment["condition"] {
  const s = asString(val);
  if (
    s === "Like New" ||
    s === "Excellent" ||
    s === "Good" ||
    s === "Heavy-Duty Ready"
  ) {
    return s;
  }
  return "Excellent";
}

function normalizePaymentStatus(val: unknown): PaymentStatus {
  const s = asString(val);
  if (s === "Paid" || s === "Pending" || s === "Failed" || s === "Refunded") {
    return s;
  }
  const lower = s.toLowerCase();
  if (lower === "paid" || lower === "succeeded") return "Paid";
  if (lower === "refunded") return "Refunded";
  if (lower === "failed") return "Failed";
  return "Pending";
}

function normalizeBookingStatus(val: unknown): BookingStatus {
  const s = asString(val);
  if (
    s === "Pending" ||
    s === "Confirmed" ||
    s === "Active" ||
    s === "Completed" ||
    s === "Cancelled"
  ) {
    return s;
  }
  const lower = s.toLowerCase();
  if (lower === "confirmed") return "Confirmed";
  if (lower === "active") return "Active";
  if (lower === "completed") return "Completed";
  if (lower === "cancelled" || lower === "canceled") return "Cancelled";
  return "Pending";
}

export function normalizeUser(raw: unknown): UserProfile | null {
  const r = asRecord(raw);
  const id = asString(r.id || r._id || r.userId);
  const email = asString(r.email);
  if (!id && !email) return null;

  const photo = asString(r.photo || r.image || r.avatar) || "/images/brand/rentora-mark.png";
  return {
    id: id || email,
    name: asString(r.name) || (email ? email.split("@")[0] : "Rentora User"),
    email,
    role: normalizeUserRole(r.role),
    photo,
    phone: asString(r.phone),
    address: asString(r.address),
    createdAt: formatDateOnly(r.createdAt),
    verified: Boolean(r.verified ?? r.emailVerified ?? true),
  };
}

export function normalizeEquipment(raw: unknown): Equipment | null {
  const r = asRecord(raw);
  const id = asString(r.id || r._id);
  const name = asString(r.name || r.title);
  if (!id || !name) return null;

  const rentalPrice = asNumber(r.rentalPrice ?? r.price, 0);
  const rentalType = normalizeRentalType(r.rentalType);
  const availableQuantity = Math.max(0, Math.round(asNumber(r.availableQuantity, 0)));
  const totalQuantity = Math.max(
    availableQuantity,
    Math.round(asNumber(r.totalQuantity, availableQuantity || 1))
  );
  const weeklyPrice = asNumber(
    r.weeklyPrice,
    rentalType === "Weekly" ? rentalPrice : Math.round(rentalPrice * 6)
  );
  const monthlyPrice = asNumber(
    r.monthlyPrice,
    rentalType === "Monthly" ? rentalPrice : Math.round(rentalPrice * 20)
  );

  const rawOwner = asRecord(r.owner);
  const ownerId = asString(rawOwner.id || rawOwner._id || r.ownerId);
  const ownerName = asString(rawOwner.name || r.ownerName, "Verified Owner");
  const ownerEmail = asString(rawOwner.email || r.ownerEmail);
  const ownerPhone = asString(rawOwner.phone || r.ownerPhone, "+880 1819-665412");

  const image = asString(r.image, "/images/equipment/excavator-20t.jpg");
  const gallery = Array.isArray(r.gallery)
    ? r.gallery.filter((x): x is string => typeof x === "string" && x.length > 0)
    : [image];

  const rentalTerms = Array.isArray(r.rentalTerms)
    ? r.rentalTerms.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    : typeof r.rentalTerms === "string"
    ? r.rentalTerms
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const bookedDates = Array.isArray(r.bookedDates)
    ? r.bookedDates.filter((x): x is string => typeof x === "string")
    : [];

  return {
    id,
    name,
    description: asString(r.description),
    category: normalizeCategory(r.category),
    location: asString(r.location, "Dhaka"),
    rentalPrice,
    rentalType,
    weeklyPrice,
    monthlyPrice,
    availableQuantity,
    totalQuantity,
    condition: normalizeCondition(r.condition),
    brand: asString(r.brand, "Rentora"),
    model: asString(r.model, "Standard"),
    image,
    gallery: gallery.length > 0 ? gallery : [image],
    rentalTerms,
    status: normalizeEquipmentStatus(r.status),
    availability: normalizeAvailability(r.availability, availableQuantity),
    rating: asNumber(r.rating, 4.8),
    reviewCount: Math.round(asNumber(r.reviewCount, 0)),
    featured: Boolean(r.featured),
    createdAt: formatDateOnly(r.createdAt),
    bookedDates,
    owner: {
      id: ownerId,
      name: ownerName,
      email: ownerEmail,
      phone: ownerPhone,
      company: asString(rawOwner.company) || undefined,
      verified: Boolean(rawOwner.verified ?? true),
      rating: asNumber(rawOwner.rating, 4.9),
      responseTime: asString(rawOwner.responseTime, "Under 30 mins"),
    },
  };
}

export function normalizeBooking(raw: unknown): Booking | null {
  const r = asRecord(raw);
  const id = asString(r.id || r._id);
  if (!id) return null;

  const equipObj = asRecord(r.equipment);
  const custObj = asRecord(r.customer);
  const ownerObj = asRecord(r.owner);

  return {
    id,
    bookingRef: asString(r.bookingRef, `RNT-${id.slice(-4).toUpperCase()}`),
    equipmentId: asString(r.equipmentId || equipObj.id || equipObj._id),
    equipmentName: asString(r.equipmentName || equipObj.name, "Rentora Equipment"),
    equipmentImage: asString(
      r.equipmentImage || equipObj.image,
      "/images/equipment/excavator-20t.jpg"
    ),
    equipmentCategory: normalizeCategory(r.equipmentCategory || equipObj.category),
    customerId: asString(r.customerId || custObj.id || custObj._id),
    customerName: asString(r.customerName || custObj.name, "Rentora Customer"),
    customerEmail: asString(r.customerEmail || custObj.email),
    customerPhone: asString(r.customerPhone || r.contactNumber || custObj.phone),
    ownerId: asString(r.ownerId || ownerObj.id || ownerObj._id),
    ownerName: asString(r.ownerName || ownerObj.name, "Verified Owner"),
    ownerEmail: asString(r.ownerEmail || ownerObj.email),
    rentalStartDate: formatDateOnly(r.rentalStartDate),
    rentalEndDate: formatDateOnly(r.rentalEndDate),
    bookingDate: formatDateOnly(r.bookingDate || r.createdAt),
    requiredQuantity: Math.max(1, Math.round(asNumber(r.requiredQuantity ?? r.quantity, 1))),
    rentalType: normalizeRentalType(r.rentalType || equipObj.rentalType),
    unitPrice: asNumber(r.unitPrice ?? equipObj.rentalPrice, 0),
    totalAmount: asNumber(r.totalAmount ?? r.amount, 0),
    deliveryAddress: asString(r.deliveryAddress),
    additionalNotes: asString(r.additionalNotes) || undefined,
    paymentStatus: normalizePaymentStatus(r.paymentStatus),
    bookingStatus: normalizeBookingStatus(r.bookingStatus ?? r.status),
    transactionId: asString(r.transactionId) || undefined,
  };
}

export function normalizePayment(raw: unknown): PaymentRecord | null {
  const r = asRecord(raw);
  const id = asString(r.id || r._id || r.transactionId);
  if (!id) return null;

  return {
    id,
    transactionId: asString(r.transactionId || r.stripeSessionId || id),
    bookingId: asString(r.bookingId),
    bookingRef: asString(r.bookingRef),
    equipmentName: asString(r.equipmentName, "Rentora Equipment"),
    customerId: asString(r.customerId),
    customerName: asString(r.customerName, "Rentora Customer"),
    ownerId: asString(r.ownerId),
    amount: asNumber(r.amount, 0),
    currency: asString(r.currency, "BDT").toUpperCase(),
    status: normalizePaymentStatus(r.status),
    paidAt: formatDateOnly(r.paidAt || r.createdAt),
    method: asString(r.method, "Stripe Checkout"),
  };
}

export function normalizeReview(raw: unknown): Review | null {
  const r = asRecord(raw);
  const id = asString(r.id || r._id);
  const customerName = asString(r.customerName);
  const comment = asString(r.comment);
  if (!customerName || !comment) return null;

  const initials =
    asString(r.initials) ||
    customerName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return {
    id: id || `${customerName}-${comment.slice(0, 12)}`,
    customerName,
    role: asString(r.role, "Verified Renter"),
    company: asString(r.company, "Rentora Client"),
    rating: Math.min(5, Math.max(1, Math.round(asNumber(r.rating, 5)))),
    comment,
    equipmentRented: asString(r.equipmentRented, "Rentora Equipment"),
    date: asString(r.date, "Recent"),
    initials,
  };
}

export function normalizeCategoryMeta(raw: unknown): CategoryMeta | null {
  const r = asRecord(raw);
  const name = asString(r.name);
  if (!name) return null;

  return {
    name: normalizeCategory(name),
    slug: asString(r.slug, name),
    shortTitle: asString(r.shortTitle, name),
    examples: asString(r.examples),
    image: asString(r.image, "/images/categories/construction.jpg"),
    count: Math.max(0, Math.round(asNumber(r.count, 0))),
  };
}

export function normalizeFavoritesPayload(raw: unknown): {
  items: Equipment[];
  ids: string[];
} {
  const r = asRecord(raw);
  const listCandidate = Array.isArray(raw)
    ? raw
    : Array.isArray(r.data)
    ? r.data
    : Array.isArray(r.favorites)
    ? r.favorites
    : Array.isArray(r.items)
    ? r.items
    : [];

  const items: Equipment[] = [];
  const idSet = new Set<string>();

  if (Array.isArray(r.favoriteIds)) {
    for (const id of r.favoriteIds) {
      if (typeof id === "string" && id.trim()) idSet.add(id.trim());
    }
  }

  for (const entry of listCandidate) {
    if (typeof entry === "string" && entry.trim()) {
      idSet.add(entry.trim());
      continue;
    }
    const rec = asRecord(entry);
    const nestedEquip = rec.equipment ? normalizeEquipment(rec.equipment) : null;
    const directEquip = nestedEquip ?? normalizeEquipment(rec);
    if (directEquip) {
      items.push(directEquip);
      idSet.add(directEquip.id);
    } else {
      const fallbackId = asString(rec.equipmentId || rec.id || rec._id);
      if (fallbackId) idSet.add(fallbackId);
    }
  }

  return { items, ids: Array.from(idSet) };
}

function normalizeMonthlySeries(raw: unknown): MonthlyMetric[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => {
    const r = asRecord(entry);
    return {
      month: asString(r.month || r.label, ""),
      bookings: Math.round(asNumber(r.bookings ?? r.count, 0)),
      revenue: asNumber(r.revenue ?? r.earnings ?? r.amount, 0),
    };
  });
}

export function normalizeOwnerAnalytics(raw: unknown): OwnerAnalytics {
  const r = asRecord(raw);
  const summary = asRecord(r.summary);
  const src = Object.keys(summary).length > 0 ? { ...r, ...summary } : r;

  return {
    totalListedEquipment: Math.round(
      asNumber(src.totalListedEquipment ?? src.totalEquipment, 0)
    ),
    approvedEquipment: Math.round(asNumber(src.approvedEquipment, 0)),
    completedRentals: Math.round(asNumber(src.completedRentals, 0)),
    activeRentals: Math.round(asNumber(src.activeRentals, 0)),
    totalEarnings: asNumber(src.totalEarnings ?? src.totalRevenue, 0),
    monthlyEarnings: asNumber(src.monthlyEarnings ?? src.currentMonthEarnings, 0),
    monthlySeries: normalizeMonthlySeries(
      r.monthlySeries ?? r.monthlyStats ?? r.monthlyEarningsSeries
    ),
  };
}

export function normalizeAdminAnalytics(raw: unknown): AdminAnalytics {
  const r = asRecord(raw);
  const summary = asRecord(r.summary);
  const src = Object.keys(summary).length > 0 ? { ...r, ...summary } : r;

  return {
    totalUsers: Math.round(asNumber(src.totalUsers, 0)),
    totalEquipment: Math.round(asNumber(src.totalEquipment, 0)),
    totalBookings: Math.round(asNumber(src.totalBookings, 0)),
    pendingApprovals: Math.round(asNumber(src.pendingApprovals, 0)),
    completedRentals: Math.round(asNumber(src.completedRentals, 0)),
    totalRevenue: asNumber(src.totalRevenue, 0),
    monthlySeries: normalizeMonthlySeries(
      r.monthlySeries ?? r.monthlyStats ?? r.monthlyBookingTrends
    ),
  };
}

export function normalizePagination(
  raw: unknown,
  fallbackCount: number,
  fallbackPage = 1,
  fallbackLimit = 6
): PaginationMeta {
  const p = asRecord(raw);
  const total = Math.max(0, Math.round(asNumber(p.total, fallbackCount)));
  const limit = Math.max(1, Math.round(asNumber(p.limit, fallbackLimit)));
  const page = Math.max(1, Math.round(asNumber(p.page, fallbackPage)));
  const totalPages = Math.max(
    1,
    Math.round(asNumber(p.totalPages, Math.ceil(total / limit) || 1))
  );

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage:
      typeof p.hasNextPage === "boolean" ? p.hasNextPage : page < totalPages,
    hasPrevPage: typeof p.hasPrevPage === "boolean" ? p.hasPrevPage : page > 1,
  };
}

export function extractErrorMessage(payload: unknown, fallback: string): string {
  const r = asRecord(payload);
  if (typeof r.message === "string" && r.message.trim()) return r.message.trim();
  if (typeof r.error === "string" && r.error.trim()) return r.error.trim();
  if (Array.isArray(r.errors) && r.errors.length > 0) {
    const first = asRecord(r.errors[0]);
    if (typeof first.message === "string" && first.message.trim()) {
      return first.message.trim();
    }
  }
  return fallback;
}
