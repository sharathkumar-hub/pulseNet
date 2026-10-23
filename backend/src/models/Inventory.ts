import mongoose, { Schema, Document } from 'mongoose';

export type StockStatusType = 'AVAILABLE' | 'LIMITED' | 'URGENT' | 'UNAVAILABLE';

export interface IInventory extends Document {
  pharmacyId: mongoose.Types.ObjectId;
  medicineId?: mongoose.Types.ObjectId;
  medicineName: string;
  genericName: string;
  category: string;
  dosage: string;
  price: number;
  quantity: number;
  stockStatus: StockStatusType;
  requiresPrescription: boolean;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InventorySchema = new Schema<IInventory>(
  {
    pharmacyId: { type: Schema.Types.ObjectId, ref: 'Pharmacy', required: true, index: true },
    medicineId: { type: Schema.Types.ObjectId, ref: 'Medicine' },
    medicineName: { type: String, required: true, trim: true, index: true },
    genericName: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    dosage: { type: String, default: 'Standard' },
    price: { type: Number, required: true, default: 0 },
    quantity: { type: Number, required: true, default: 0 },
    stockStatus: {
      type: String,
      enum: ['AVAILABLE', 'LIMITED', 'URGENT', 'UNAVAILABLE'],
      default: 'AVAILABLE',
    },
    requiresPrescription: { type: Boolean, default: false },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

InventorySchema.index({ pharmacyId: 1, medicineName: 1 });

export const Inventory = mongoose.model<IInventory>('Inventory', InventorySchema);
