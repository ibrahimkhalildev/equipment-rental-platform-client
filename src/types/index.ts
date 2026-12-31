export type UserRole = "customer" | "owner" | "admin";

export type EquipmentCategory =
  | "Construction Equipment"
  | "Photography Equipment"
  | "Vehicles & Transportation"
  | "Agriculture Equipment"
  | "Electronics"
  | "Event Equipment";

export type RentalType = "Daily" | "Weekly" | "Monthly";

export type EquipmentStatus = "Pending" | "Approved" | "Rejected";

export type AvailabilityStatus =
  | "Available"
  | "Limited"
  | "Unavailable";

export type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  photo: string;
  phone: string;
  address: string;
  createdAt: string;
  verified?: boolean;
}

export interface EquipmentOwnerInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  verified: boolean;
  rating: number;
  responseTime: string;
}

export interface Equipment {
  id: string;
  name: string;
  description: string;
  category: EquipmentCategory;
  location: string;
  rentalPrice: number;
  rentalType: RentalType;
  weeklyPrice: number;
  monthlyPrice: number;
  availableQuantity: number;
  totalQuantity: number;
  condition: "Like New" | "Excellent" | "Good" | "Heavy-Duty Ready";
  brand: string;
  model: string;
  image: string;
  gallery?: string[];
  rentalTerms: string[];
  status: EquipmentStatus;
  availability: AvailabilityStatus;
  rating: number;
  reviewCount: number;
  featured?: boolean;
  createdAt: string;
  bookedDates?: string[];
  owner: EquipmentOwnerInfo;
}

export interface Booking {
  id: string;
  bookingRef: string;
  equipmentId: string;
  equipmentName: string;
  equipmentImage: string;
  equipmentCategory: EquipmentCategory;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  rentalStartDate: string;
  rentalEndDate: string;
  bookingDate: string;
  requiredQuantity: number;
  rentalType: RentalType;
  unitPrice: number;
  totalAmount: number;
  deliveryAddress: string;
  additionalNotes?: string;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  transactionId?: string;
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  bookingId: string;
  bookingRef: string;
  equipmentName: string;
  customerId: string;
  customerName: string;
  ownerId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paidAt: string;
  method: string;
}

export interface Review {
  id: string;
  customerName: string;
  role: string;
  company: string;
  rating: number;
  comment: string;
  equipmentRented: string;
  date: string;
  initials: string;
}

export interface CategoryMeta {
  name: EquipmentCategory;
  slug: string;
  shortTitle: string;
  examples: string;
  image: string;
  count: number;
}

export interface MonthlyMetric {
  month: string;
  bookings: number;
  revenue: number;
}

export interface OwnerAnalytics {
  totalListedEquipment: number;
  approvedEquipment: number;
  completedRentals: number;
  activeRentals: number;
  totalEarnings: number;
  monthlyEarnings: number;
  monthlySeries: MonthlyMetric[];
}

export interface AdminAnalytics {
  totalUsers: number;
  totalEquipment: number;
  totalBookings: number;
  pendingApprovals: number;
  completedRentals: number;
  totalRevenue: number;
  monthlySeries: MonthlyMetric[];
}

export interface QuickEnquiryPayload {
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  equipmentNeeded: string;
  message?: string;
}
