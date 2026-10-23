import mongoose, { Schema, Document } from 'mongoose';

export type OrderStatus =
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'ONLINE_RAZORPAY' | 'PAY_ON_PICKUP';
export type OrderType = 'RESERVATION_PICKUP' | 'HOME_DELIVERY';

export interface IOrderItem {
  medicineId?: mongoose.Types.ObjectId;
  inventoryId?: mongoose.Types.ObjectId;
  medicineName: string;
  genericName?: string;
  dosage?: string;
  price: number;
  quantity: number;
  requiresPrescription: boolean;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  timestamp: Date;
  note: string;
  updatedBy: string;
}

export interface IOrder extends Document {
  orderId: string; // e.g. '#MED-84920'
  userId?: mongoose.Types.ObjectId;
  patientName: string;
  patientPhone: string;
  deliveryAddress: string;
  pharmacyId: mongoose.Types.ObjectId;
  pharmacyName: string;
  items: IOrderItem[];
  totalAmount: number;
  orderType: OrderType;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  prescriptionUploaded: boolean;
  prescriptionVerified: boolean;
  cancellationReason?: string;
  statusHistory: IOrderStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    medicineId: { type: Schema.Types.ObjectId, ref: 'Medicine' },
    inventoryId: { type: Schema.Types.ObjectId, ref: 'Inventory' },
    medicineName: { type: String, required: true },
    genericName: { type: String },
    dosage: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    requiresPrescription: { type: Boolean, default: false },
  },
  { _id: false }
);

const OrderStatusHistorySchema = new Schema<IOrderStatusHistory>(
  {
    status: {
      type: String,
      enum: [
        'PENDING_CONFIRMATION',
        'CONFIRMED',
        'PREPARING',
        'READY_FOR_PICKUP',
        'OUT_FOR_DELIVERY',
        'COMPLETED',
        'CANCELLED',
      ],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    patientName: { type: String, required: true, trim: true },
    patientPhone: { type: String, required: true, trim: true },
    deliveryAddress: { type: String, required: true },
    pharmacyId: { type: Schema.Types.ObjectId, ref: 'Pharmacy', required: true, index: true },
    pharmacyName: { type: String, required: true },
    items: [OrderItemSchema],
    totalAmount: { type: Number, required: true, min: 0 },
    orderType: {
      type: String,
      enum: ['RESERVATION_PICKUP', 'HOME_DELIVERY'],
      default: 'RESERVATION_PICKUP',
    },
    orderStatus: {
      type: String,
      enum: [
        'PENDING_CONFIRMATION',
        'CONFIRMED',
        'PREPARING',
        'READY_FOR_PICKUP',
        'OUT_FOR_DELIVERY',
        'COMPLETED',
        'CANCELLED',
      ],
      default: 'PENDING_CONFIRMATION',
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    paymentMethod: {
      type: String,
      enum: ['ONLINE_RAZORPAY', 'PAY_ON_PICKUP'],
      default: 'ONLINE_RAZORPAY',
    },
    paymentId: { type: String },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String },
    prescriptionUploaded: { type: Boolean, default: false },
    prescriptionVerified: { type: Boolean, default: false },
    cancellationReason: { type: String },
    statusHistory: [OrderStatusHistorySchema],
  },
  { timestamps: true }
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ pharmacyId: 1, orderStatus: 1 });

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
