import mongoose, { Schema, Document } from 'mongoose';

export type BloodGroupType = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export interface IDonor extends Document {
  userId?: mongoose.Types.ObjectId;
  donorCode: string; // e.g. V-DONOR-904 (anonymized public identifier)
  bloodGroup: BloodGroupType;
  eligibilityStatus: 'ELIGIBLE' | 'TEMPORARY_DEFERRED' | 'INELIGIBLE';
  serviceArea: string; // e.g. Indiranagar, Metro East (general locality, NOT private street address)
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude] for proximity calculations
  };
  availabilitySchedule: string;
  isAvailable: boolean;
  isVerified: boolean;
  lastDonationDate: string;
  totalDonations: number;
  responseRate: string;
  contactNumber: string; // Direct voluntary contact
  createdAt: Date;
  updatedAt: Date;
}

const DonorSchema = new Schema<IDonor>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    donorCode: { type: String, required: true, unique: true, index: true },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
      required: true,
      index: true,
    },
    eligibilityStatus: {
      type: String,
      enum: ['ELIGIBLE', 'TEMPORARY_DEFERRED', 'INELIGIBLE'],
      default: 'ELIGIBLE',
    },
    serviceArea: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    availabilitySchedule: { type: String, default: 'All Days (24/7 Emergency Alert)' },
    isAvailable: { type: Boolean, default: true, index: true },
    isVerified: { type: Boolean, default: true },
    lastDonationDate: { type: String, default: '3 months ago' },
    totalDonations: { type: Number, default: 1 },
    responseRate: { type: String, default: '100% fast response' },
    contactNumber: { type: String, required: true },
  },
  { timestamps: true }
);

DonorSchema.index({ location: '2dsphere' });

export const Donor = mongoose.model<IDonor>('Donor', DonorSchema);
