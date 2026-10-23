import mongoose, { Schema, Document } from 'mongoose';

export type EmergencyRequestType = 'BLOOD' | 'MEDICINE' | 'GENERAL';
export type EmergencyUrgency = 'CRITICAL' | 'HIGH' | 'MEDIUM';
export type EmergencyStatus = 'SEARCHING' | 'MATCHING' | 'MATCHED' | 'FULFILLED' | 'CANCELLED';

export interface IMatchedResource {
  resourceId: string;
  resourceType: 'hospital' | 'blood_bank' | 'pharmacy' | 'donor';
  name: string;
  distanceMeters: number;
  phone: string;
}

export interface IEmergencyRequest extends Document {
  userId?: mongoose.Types.ObjectId;
  type: EmergencyRequestType;
  patientName: string;
  hospitalName: string;
  bloodGroup?: string;
  unitsNeeded?: number;
  medicineName?: string;
  urgency: EmergencyUrgency;
  contactPhone: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  locationName: string;
  status: EmergencyStatus;
  matchedCount: number;
  matchedResources: IMatchedResource[];
  createdAt: Date;
  updatedAt: Date;
}

const MatchedResourceSchema = new Schema<IMatchedResource>(
  {
    resourceId: { type: String, required: true },
    resourceType: {
      type: String,
      enum: ['hospital', 'blood_bank', 'pharmacy', 'donor'],
      required: true,
    },
    name: { type: String, required: true },
    distanceMeters: { type: Number, required: true },
    phone: { type: String, required: true },
  },
  { _id: false }
);

const EmergencyRequestSchema = new Schema<IEmergencyRequest>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: ['BLOOD', 'MEDICINE', 'GENERAL'],
      required: true,
    },
    patientName: { type: String, required: true },
    hospitalName: { type: String, required: true },
    bloodGroup: { type: String },
    unitsNeeded: { type: Number, default: 1 },
    medicineName: { type: String },
    urgency: {
      type: String,
      enum: ['CRITICAL', 'HIGH', 'MEDIUM'],
      default: 'CRITICAL',
    },
    contactPhone: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    locationName: { type: String, default: 'Current GPS Location' },
    status: {
      type: String,
      enum: ['SEARCHING', 'MATCHING', 'MATCHED', 'FULFILLED', 'CANCELLED'],
      default: 'SEARCHING',
    },
    matchedCount: { type: Number, default: 0 },
    matchedResources: [MatchedResourceSchema],
  },
  { timestamps: true }
);

EmergencyRequestSchema.index({ location: '2dsphere' });
EmergencyRequestSchema.index({ userId: 1, createdAt: -1 });

export const EmergencyRequest = mongoose.model<IEmergencyRequest>('EmergencyRequest', EmergencyRequestSchema);
