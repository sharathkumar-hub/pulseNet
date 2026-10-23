import mongoose, { Schema, Document } from 'mongoose';

export type AuditActionType =
  | 'INVENTORY_STOCK_UPDATE'
  | 'INVENTORY_ITEM_ADD'
  | 'BLOOD_BANK_STOCK_UPDATE'
  | 'ORDER_STATUS_TRANSITION'
  | 'EMERGENCY_STATUS_UPDATE'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_WEBHOOK_PROCESSED'
  | 'DONOR_AVAILABILITY_TOGGLE';

export interface IAuditLog extends Document {
  action: AuditActionType;
  actorId?: mongoose.Types.ObjectId;
  actorRole?: string;
  actorName?: string;
  targetId: string;
  targetType: 'Inventory' | 'BloodBank' | 'Order' | 'EmergencyRequest' | 'Donor' | 'Payment';
  previousState?: any;
  newState?: any;
  metadata?: any;
  ipAddress?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true, index: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    actorRole: { type: String },
    actorName: { type: String },
    targetId: { type: String, required: true, index: true },
    targetType: { type: String, required: true },
    previousState: { type: Schema.Types.Mixed },
    newState: { type: Schema.Types.Mixed },
    metadata: { type: Schema.Types.Mixed },
    ipAddress: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AuditLogSchema.index({ targetId: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
