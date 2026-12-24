import mongoose, { Schema, Document } from 'mongoose';

export interface IBloodInventoryItem {
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';
  units: number;
  lastUpdated: Date;
}

export interface IBloodBank extends Document {
  name: string;
  address: string;
  phone: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  bloodInventory: IBloodInventoryItem[];
  operatingHours: string;
  isVerified: boolean;
  ownerId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BloodInventoryItemSchema = new Schema<IBloodInventoryItem>(
  {
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
      required: true,
    },
    units: { type: Number, required: true, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { _id: false }
);

const BloodBankSchema = new Schema<IBloodBank>(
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
    bloodInventory: [BloodInventoryItemSchema],
    operatingHours: { type: String, default: '24/7 Emergency Reserve' },
    isVerified: { type: Boolean, default: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// 2dsphere index for radius and distance calculation
BloodBankSchema.index({ location: '2dsphere' });

export const BloodBank = mongoose.model<IBloodBank>('BloodBank', BloodBankSchema);
