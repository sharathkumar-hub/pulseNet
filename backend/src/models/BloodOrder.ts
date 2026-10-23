import mongoose, { Schema, Document } from 'mongoose';

export type BloodOrderStage =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PREPARED'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export interface IBloodOrder extends Document {
  orderId: string;
  userId?: mongoose.Types.ObjectId;
  bloodGroup: string;
  units: number;
  patientName: string;
  hospitalName: string;
  urgencyPriority: 'HIGH EMERGENCY' | 'CRITICAL' | 'MEDIUM';
  currentStage: BloodOrderStage;
  provider: {
    id: string;
    name: string;
    providerType: string;
    locality: string;
    address: string;
    contactPhone: string;
    rating: number;
    verified: boolean;
    distanceKm: number;
  };
  deliveryPartner: {
    id: string;
    name: string;
    phone: string;
    statusText: string;
    estimatedArrivalMins: number;
    avatarUrl: string;
    verified: boolean;
    rating: number;
  };
  vehicle: {
    type: string;
    registrationNumber: string;
    temperatureControlled: boolean;
  };
  originCoordinates: [number, number]; // [lng, lat]
  destCoordinates: [number, number]; // [lng, lat]
  vehicleCoordinates: [number, number]; // [lng, lat]
  estimatedDeliveryTime: string;
  distanceRemainingKm: number;
  activityLogs: Array<{
    id: string;
    timestamp: string;
    title: string;
    description: string;
    completed: boolean;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const BloodOrderSchema = new Schema<IBloodOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    bloodGroup: { type: String, required: true },
    units: { type: Number, required: true, default: 1 },
    patientName: { type: String, required: true },
    hospitalName: { type: String, required: true },
    urgencyPriority: {
      type: String,
      enum: ['HIGH EMERGENCY', 'CRITICAL', 'MEDIUM'],
      default: 'HIGH EMERGENCY',
    },
    currentStage: {
      type: String,
      enum: ['PLACED', 'CONFIRMED', 'PREPARED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED'],
      default: 'OUT_FOR_DELIVERY',
    },
    provider: {
      id: { type: String, default: 'prov-101' },
      name: { type: String, default: 'City Care Emergency Blood Bank' },
      providerType: { type: String, default: 'Verified Blood Bank' },
      locality: { type: String, default: 'Medical Zone, Hospital Road' },
      address: { type: String, default: 'Plot 10, Healthcare Enclave, Gate 3' },
      contactPhone: { type: String, default: '+91 98765 99880' },
      rating: { type: Number, default: 4.9 },
      verified: { type: Boolean, default: true },
      distanceKm: { type: Number, default: 3.2 },
    },
    deliveryPartner: {
      id: { type: String, default: 'del-502' },
      name: { type: String, default: 'Rahul Kumar' },
      phone: { type: String, default: '+91 98765 88123' },
      statusText: { type: String, default: 'On the way to hospital' },
      estimatedArrivalMins: { type: Number, default: 18 },
      avatarUrl: {
        type: String,
        default:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      },
      verified: { type: Boolean, default: true },
      rating: { type: Number, default: 4.95 },
    },
    vehicle: {
      type: { type: String, default: 'Medical Emergency Dispatch Bike' },
      registrationNumber: { type: String, default: 'KA 01 AB 1234' },
      temperatureControlled: { type: Boolean, default: true },
    },
    originCoordinates: { type: [Number], default: [77.6050, 12.9800] },
    destCoordinates: { type: [Number], default: [77.5946, 12.9716] },
    vehicleCoordinates: { type: [Number], default: [77.5990, 12.9760] },
    estimatedDeliveryTime: { type: String, default: 'In 18 mins' },
    distanceRemainingKm: { type: Number, default: 2.8 },
    activityLogs: [
      {
        id: { type: String },
        timestamp: { type: String },
        title: { type: String },
        description: { type: String },
        completed: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export const BloodOrder = mongoose.model<IBloodOrder>('BloodOrder', BloodOrderSchema);
