import mongoose, { Schema, Document } from 'mongoose';

export interface IHospital extends Document {
  name: string;
  type:
    | 'Government'
    | 'Private Multi-Specialty'
    | 'Trauma & Emergency'
    | 'District Hospital'
    | 'Government Medical College Hospital'
    | 'Cooperative Multi-Specialty'
    | string;
  address: string;
  phone: string;
  emergencyAvailable: boolean;
  icuBedsAvailable: number;
  operatingHours: string;
  services: string[];
  isVerified: boolean;
  ownerId?: mongoose.Types.ObjectId;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt: Date;
  updatedAt: Date;
}

const HospitalSchema = new Schema<IHospital>(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: [
        'Government',
        'Private Multi-Specialty',
        'Trauma & Emergency',
        'District Hospital',
        'Government Medical College Hospital',
        'Cooperative Multi-Specialty',
      ],
      default: 'Trauma & Emergency',
    },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    emergencyAvailable: { type: Boolean, default: true },
    icuBedsAvailable: { type: Number, default: 5 },
    operatingHours: { type: String, default: '24 Hours Open' },
    services: [{ type: String }],
    isVerified: { type: Boolean, default: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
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
  },
  { timestamps: true }
);

// Geospatial 2dsphere index for ultra-fast spatial search ($near, $geoNear)
HospitalSchema.index({ location: '2dsphere' });

export const Hospital = mongoose.model<IHospital>('Hospital', HospitalSchema);
