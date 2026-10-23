export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export type StockStatus = 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE' | 'URGENT';

export type ThemeMode = 'dark' | 'light' | 'system';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  name: string;
}

export interface UserLocationState {
  latitude: number;
  longitude: number;
  accuracy: number; // in meters
  timestamp: number;
  loading: boolean;
  error: string | null;
  status: 'idle' | 'prompt' | 'locating' | 'granted' | 'denied' | 'unavailable' | 'weak_gps';
  isGps: boolean;
  locationName: string;
}

export interface Hospital {
  id: string;
  name: string;
  type: 'hospital';
  address: string;
  locality: string;
  distanceKm: number;
  phone: string;
  emergencyLine?: string;
  rating: number;
  emergencyAvailable: boolean;
  traumaCenter: boolean;
  openStatus: 'OPEN_24_7' | 'EMERGENCY_ONLY' | 'CLOSED';
  icuBedsAvailable?: number;
  operatingHours: string;
  lat: number;
  lng: number;
  verified: boolean;
  specialties?: string[];
  updatedMinutesAgo: number;
}

export interface BloodBankFacility {
  id: string;
  name: string;
  type: 'blood_bank';
  address: string;
  locality: string;
  distanceKm: number;
  phone: string;
  emergencyLine?: string;
  rating: number;
  openStatus: 'OPEN_24_7' | 'OPEN_REGULAR' | 'CLOSED';
  availableBloodGroups: BloodGroup[];
  unitsAvailable?: number;
  operatingHours: string;
  lat: number;
  lng: number;
  verified: boolean;
  lastUpdated: string;
  updatedMinutesAgo: number;
}

export interface Pharmacy {
  id: string;
  name: string;
  address: string;
  locality: string;
  distanceKm: number;
  phone: string;
  emergencyLine?: string;
  rating: number;
  openNow: boolean;
  operatingHours: string;
  lat: number;
  lng: number;
  verified: boolean;
  totalInventoryCount: number;
  updatedMinutesAgo: number;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: 'Antibiotic' | 'Analgesic / Pain Relief' | 'Diabetes / Insulin' | 'Cardiovascular' | 'Emergency / Critical' | 'Respiratory' | 'General';
  dosage: string;
  price: number;
  stockQuantity: number;
  stockStatus: StockStatus;
  pharmacyId: string;
  pharmacyName: string;
  pharmacyLocality: string;
  pharmacyDistanceKm: number;
  pharmacyPhone: string;
  updatedMinutesAgo: number;
  requiresPrescription: boolean;
  description?: string;
}

export interface BloodDonor {
  id: string;
  donorCode: string; // e.g. "DONOR-4821" for privacy protection
  fullName?: string;
  bloodGroup: BloodGroup;
  distanceKm: number;
  isVerified: boolean;
  isAvailable: boolean;
  lastActiveText: string;
  locality: string;
  lat: number;
  lng: number;
  contactNumber: string;
  totalDonations: number;
  lastDonationDate: string;
  responseRate: string;
  aadhaarVerified?: boolean;
}

export type EmergencyResourceType = 'hospital' | 'blood_bank' | 'pharmacy' | 'donor';

export interface EmergencyResourceItem {
  id: string;
  name: string;
  resourceType: EmergencyResourceType;
  lat: number;
  lng: number;
  distanceKm: number;
  distanceFormatted: string;
  locality: string;
  address: string;
  phone: string;
  statusBadge: string;
  statusType: 'success' | 'warning' | 'urgent' | 'info';
  secondaryInfo: string;
  freshnessText: string;
  directionsUrl: string;
  matchedAttribute?: string;
  verified: boolean;
  relativeX?: number; // 0-100% for radar
  relativeY?: number; // 0-100% for radar
}

export type AuthProviderType = 'GOOGLE' | 'GITHUB' | 'LINKEDIN' | 'AADHAAR' | 'EMAIL' | 'DEMO';

export interface AadhaarEkycData {
  aadhaarNumber: string; // e.g. "5482 9102 3847" or masked "XXXX-XXXX-3847"
  fullName: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  dob: string; // e.g. "1996-08-14"
  age: number;
  careOf?: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email?: string;
  photoUrl: string;
  bloodGroup?: BloodGroup;
  abhaId: string; // e.g. "91-4820-1928-3019@abdm"
  verifiedAt: string;
  signatureVerified: boolean;
}

export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface EmergencyRequest {
  id: string;
  requestType: 'BLOOD' | 'MEDICINE';
  patientName: string;
  bloodGroup?: BloodGroup;
  medicineName?: string;
  unitsNeeded?: number;
  hospitalName: string;
  roomNo?: string;
  urgency: UrgencyLevel;
  contactPhone: string;
  locationName: string;
  lat: number;
  lng: number;
  status: 'SEARCHING' | 'MATCHING' | 'DONOR_FOUND' | 'FULFILLED';
  matchedCount: number;
  createdAt: string;
  notes?: string;
}

export interface ActiveUserLocation {
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
  isGps: boolean;
}

/* ==========================================================================
   BLOOD ORDER LOGISTICS & TRACKING TYPES
   ========================================================================== */

export type BloodOrderStage = 
  | 'PLACED' 
  | 'CONFIRMED' 
  | 'PREPARED' 
  | 'PICKED_UP' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED';

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  statusText: string;
  estimatedArrivalMins: number;
  avatarUrl: string;
  verified: boolean;
  rating: number;
}

export interface DeliveryVehicle {
  type: string; // e.g. 'Medical Logistics Bike' | 'Emergency Cold-Chain Van'
  registrationNumber: string; // e.g. 'KA 01 AB 1234'
  temperatureControlled: boolean;
}

export interface BloodProvider {
  id: string;
  name: string;
  providerType: 'Verified Blood Bank' | 'Hospital Trauma Center';
  locality: string;
  address: string;
  contactPhone: string;
  rating: number;
  verified: boolean;
  distanceKm: number;
}

export interface TrackingActivityLog {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface BloodOrder {
  id: string; // e.g. '#BLD-10248'
  bloodGroup: BloodGroup;
  units: number;
  patientName: string;
  hospitalName: string;
  urgencyPriority: 'HIGH EMERGENCY' | 'CRITICAL' | 'MEDIUM';
  currentStage: BloodOrderStage;
  provider: BloodProvider;
  deliveryPartner: DeliveryPartner;
  vehicle: DeliveryVehicle;
  activityLogs: TrackingActivityLog[];
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  vehicleLat: number;
  vehicleLng: number;
  createdAt: string;
  estimatedDeliveryTime: string;
  distanceRemainingKm: number;
}

/* ==========================================================================
   MEDICINE ORDER & PAYMENT TYPES
   ========================================================================== */

export type MedicineOrderStatus =
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatusType = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethodType = 'ONLINE_RAZORPAY' | 'PAY_ON_PICKUP';

export interface MedicineOrderItem {
  medicineId?: string;
  inventoryId?: string;
  medicineName: string;
  genericName?: string;
  dosage?: string;
  price: number;
  quantity: number;
  requiresPrescription: boolean;
}

export interface MedicineOrder {
  _id?: string;
  id?: string;
  orderId: string;
  userId?: string;
  patientName: string;
  patientPhone: string;
  deliveryAddress: string;
  pharmacyId: string;
  pharmacyName: string;
  items: MedicineOrderItem[];
  totalAmount: number;
  orderType: 'RESERVATION_PICKUP' | 'HOME_DELIVERY';
  orderStatus: MedicineOrderStatus;
  paymentStatus: PaymentStatusType;
  paymentMethod: PaymentMethodType;
  paymentId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  prescriptionUploaded: boolean;
  prescriptionVerified: boolean;
  cancellationReason?: string;
  statusHistory?: Array<{
    status: MedicineOrderStatus;
    timestamp: string | Date;
    note: string;
    updatedBy: string;
  }>;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

