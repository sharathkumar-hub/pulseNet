import mongoose, { Schema, Document } from 'mongoose';

export type PaymentTransactionStatus =
  | 'CREATED'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'FAILED'
  | 'REFUNDED';

export interface IWebhookLog {
  eventId: string;
  event: string;
  receivedAt: Date;
  signatureVerified: boolean;
  payload: any;
}

export interface IPayment extends Document {
  paymentId: string; // Internal unique ID e.g. "pay_rec_..."
  orderId: mongoose.Types.ObjectId;
  orderNumber: string;
  userId?: mongoose.Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number; // in INR rupees
  amountPaise: number; // in INR paise for Razorpay
  currency: string;
  status: PaymentTransactionStatus;
  signatureVerified: boolean;
  method?: string;
  cardNetwork?: string;
  upiVpa?: string;
  bank?: string;
  wallet?: string;
  errorCode?: string;
  errorDescription?: string;
  errorSource?: string;
  errorStep?: string;
  errorReason?: string;
  webhookEvents: IWebhookLog[];
  refundId?: string;
  refundAmount?: number;
  refundStatus?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WebhookLogSchema = new Schema<IWebhookLog>(
  {
    eventId: { type: String, required: true },
    event: { type: String, required: true },
    receivedAt: { type: Date, default: Date.now },
    signatureVerified: { type: Boolean, default: false },
    payload: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const PaymentSchema = new Schema<IPayment>(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String, index: true },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['CREATED', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED'],
      default: 'CREATED',
    },
    signatureVerified: { type: Boolean, default: false },
    method: { type: String },
    cardNetwork: { type: String },
    upiVpa: { type: String },
    bank: { type: String },
    wallet: { type: String },
    errorCode: { type: String },
    errorDescription: { type: String },
    errorSource: { type: String },
    errorStep: { type: String },
    errorReason: { type: String },
    webhookEvents: [WebhookLogSchema],
    refundId: { type: String },
    refundAmount: { type: Number },
    refundStatus: { type: String },
  },
  { timestamps: true }
);

PaymentSchema.index({ userId: 1, createdAt: -1 });

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
