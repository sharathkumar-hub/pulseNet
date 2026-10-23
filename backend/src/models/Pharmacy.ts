import mongoose, { Schema, Document } from 'mongoose';

export interface IPharmacy extends Document {
  name: string;
  address: string;
  phone: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  operatingHours: string;
  isOpen: boolean;
  isVerified: boolean;
  ownerId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PharmacySchema = new Schema<IPharmacy>(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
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
    operatingHours: { type: String, default: '24/7 Service' },
    isOpen: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

PharmacySchema.index({ location: '2dsphere' });

export const Pharmacy = mongoose.model<IPharmacy>('Pharmacy', PharmacySchema);
