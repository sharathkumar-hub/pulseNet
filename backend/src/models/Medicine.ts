import mongoose, { Schema, Document } from 'mongoose';

export interface IMedicine extends Document {
  name: string;
  genericName: string;
  category: string;
  dosage: string;
  price: number;
  requiresPrescription: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MedicineSchema = new Schema<IMedicine>(
  {
    name: { type: String, required: true, trim: true, index: true },
    genericName: { type: String, required: true, trim: true, index: true },
    category: { type: String, required: true, trim: true },
    dosage: { type: String, required: true },
    price: { type: Number, required: true },
    requiresPrescription: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Medicine = mongoose.model<IMedicine>('Medicine', MedicineSchema);
