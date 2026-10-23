import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Payment, IPayment } from '../models/Payment.js';
import { Order, IOrder } from '../models/Order.js';
import { Inventory } from '../models/Inventory.js';
import { realtimeService } from './realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';

export interface RazorpayOrderConfig {
  configured: boolean;
  orderId?: string;
  orderNumber?: string;
  razorpayOrderId?: string;
  amount?: number;
  amountPaise?: number;
  currency?: string;
  keyId?: string;
  message?: string;
}

export interface PaymentVerificationResult {
  success: boolean;
  verified: boolean;
  message: string;
  order?: any;
  payment?: any;
}

export class PaymentService {
  private static getRazorpayInstance(): Razorpay | null {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId === 'rzp_test_placeholder' || keyId.trim() === '') {
      return null;
    }

    return new Razorpay({
      key_id: keyId.trim(),
      key_secret: keySecret.trim(),
    });
  }

  public static isConfigured(): boolean {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    return Boolean(keyId && keySecret && keyId !== 'rzp_test_placeholder' && keyId.trim() !== '');
  }

  public static getPublicConfig(): { configured: boolean; keyId: string | null } {
    const configured = this.isConfigured();
    return {
      configured,
      keyId: configured ? (process.env.RAZORPAY_KEY_ID?.trim() || null) : null,
    };
  }

  /**
   * Create Razorpay Order on Backend
   */
  public static async createPaymentOrder(order: IOrder): Promise<RazorpayOrderConfig> {
    const razorpay = this.getRazorpayInstance();
    const amountPaise = Math.round(order.totalAmount * 100);

    if (!razorpay) {
      return {
        configured: false,
        orderId: order._id.toString(),
        orderNumber: order.orderId,
        amount: order.totalAmount,
        amountPaise,
        currency: 'INR',
        message:
          'Razorpay payment gateway is not configured. Please add valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env to activate live or test card/UPI checkout.',
      };
    }

    try {
      const razorpayOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: order.orderId,
        notes: {
          pharmacyId: order.pharmacyId.toString(),
          pharmacyName: order.pharmacyName,
          patientName: order.patientName,
          orderId: order._id.toString(),
        },
      });

      // Update Order with Razorpay Order ID
      order.razorpayOrderId = razorpayOrder.id;
      await order.save();

      // Persist Payment Attempt Record
      const paymentRecord = new Payment({
        paymentId: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        orderId: order._id,
        orderNumber: order.orderId,
        userId: order.userId,
        razorpayOrderId: razorpayOrder.id,
        amount: order.totalAmount,
        amountPaise,
        currency: 'INR',
        status: 'CREATED',
        signatureVerified: false,
      });
      await paymentRecord.save();

      return {
        configured: true,
        orderId: order._id.toString(),
        orderNumber: order.orderId,
        razorpayOrderId: razorpayOrder.id,
        amount: order.totalAmount,
        amountPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID?.trim(),
        message: 'Razorpay order created successfully.',
      };
    } catch (err: any) {
      console.error('[PulseNet Razorpay] Order creation failed:', err);
      throw new Error(`Razorpay gateway error: ${err.message || 'Failed to create order'}`);
    }
  }

  /**
   * Cryptographically Verify Payment Signature (HMAC-SHA256)
   */
  public static async verifyPaymentSignature(params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    orderId?: string;
  }): Promise<PaymentVerificationResult> {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = params;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      return {
        success: false,
        verified: false,
        message: 'Razorpay secret key is missing in server environment. Cannot verify signature.',
      };
    }

    // Generate expected signature: HMAC-SHA256 of "order_id|payment_id"
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret.trim())
      .update(body)
      .digest('hex');

    const isAuthentic = expectedSignature === razorpaySignature;

    if (!isAuthentic) {
      console.warn(`[PulseNet Payment] Invalid signature detected for order ${razorpayOrderId}`);
      // Record payment attempt as failed in DB
      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        {
          status: 'FAILED',
          razorpayPaymentId,
          razorpaySignature,
          errorCode: 'INVALID_SIGNATURE',
          errorDescription: 'HMAC-SHA256 signature mismatch',
        }
      );

      return {
        success: false,
        verified: false,
        message: 'Payment verification failed: Signature mismatch. Transaction cannot be confirmed.',
      };
    }

    // Find and update Order
    const order = await Order.findOne({ razorpayOrderId });
    if (!order) {
      return {
        success: false,
        verified: true,
        message: 'Payment verified, but corresponding order was not found.',
      };
    }

    order.paymentStatus = 'PAID';
    order.orderStatus = 'CONFIRMED';
    order.razorpayPaymentId = razorpayPaymentId;
    order.statusHistory.push({
      status: 'CONFIRMED',
      timestamp: new Date(),
      note: `Payment verified successfully via Razorpay (Txn ID: ${razorpayPaymentId})`,
      updatedBy: 'Razorpay Gateway',
    });
    await order.save();

    // Update Payment Record
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        status: 'CAPTURED',
        razorpayPaymentId,
        razorpaySignature,
        signatureVerified: true,
      },
      { new: true }
    );

    // Audit log
    await AuditLog.create({
      action: 'PAYMENT_VERIFIED',
      actorName: order.patientName,
      targetId: order._id.toString(),
      targetType: 'Order',
      metadata: {
        orderNumber: order.orderId,
        razorpayPaymentId,
        amount: order.totalAmount,
      },
    });

    // Broadcast realtime event
    realtimeService.broadcast('PAYMENT_UPDATED', {
      orderId: order._id.toString(),
      orderNumber: order.orderId,
      status: 'PAID',
      razorpayPaymentId,
    });
    realtimeService.broadcast('ORDER_STATUS_UPDATED', {
      orderId: order._id.toString(),
      orderNumber: order.orderId,
      orderStatus: 'CONFIRMED',
      paymentStatus: 'PAID',
    });

    return {
      success: true,
      verified: true,
      message: 'Payment verified and confirmed by bank gateway.',
      order,
      payment,
    };
  }

  /**
   * Process Signed Webhooks from Razorpay
   */
  public static async processWebhook(
    rawBody: string,
    signature: string,
    eventPayload: any
  ): Promise<{ success: boolean; message: string; duplicate?: boolean }> {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.warn('[PulseNet Webhook] Received webhook but RAZORPAY_WEBHOOK_SECRET is not configured.');
      return { success: false, message: 'Webhook secret not configured on server' };
    }

    // Verify Webhook Signature: HMAC-SHA256 of raw body with webhook secret
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret.trim())
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.warn('[PulseNet Webhook] Invalid webhook signature detected.');
      return { success: false, message: 'Invalid webhook signature' };
    }

    const eventId = eventPayload?.id || `evt_${Date.now()}`;
    const eventType = eventPayload?.event;
    const paymentEntity = eventPayload?.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id;
    const razorpayPaymentId = paymentEntity?.id;

    if (!razorpayOrderId) {
      return { success: true, message: 'Event ignored: no razorpayOrderId present' };
    }

    // Check for Duplicate Webhook Event (Idempotency)
    const existingPayment = await Payment.findOne({
      razorpayOrderId,
      'webhookEvents.eventId': eventId,
    });

    if (existingPayment) {
      return { success: true, message: 'Duplicate webhook event ignored (idempotent)', duplicate: true };
    }

    // Log the event inside Payment
    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        $push: {
          webhookEvents: {
            eventId,
            event: eventType,
            receivedAt: new Date(),
            signatureVerified: true,
            payload: eventPayload,
          },
        },
      }
    );

    // Handle payment events
    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const order = await Order.findOne({ razorpayOrderId });
      if (order && order.paymentStatus !== 'PAID') {
        order.paymentStatus = 'PAID';
        order.orderStatus = 'CONFIRMED';
        order.razorpayPaymentId = razorpayPaymentId;
        order.statusHistory.push({
          status: 'CONFIRMED',
          timestamp: new Date(),
          note: `Payment confirmed via webhook (${eventType})`,
          updatedBy: 'Razorpay Webhook',
        });
        await order.save();

        await Payment.findOneAndUpdate(
          { razorpayOrderId },
          { status: 'CAPTURED', razorpayPaymentId, signatureVerified: true }
        );

        realtimeService.broadcast('ORDER_STATUS_UPDATED', {
          orderId: order._id.toString(),
          orderNumber: order.orderId,
          orderStatus: 'CONFIRMED',
          paymentStatus: 'PAID',
        });
      }
    } else if (eventType === 'payment.failed') {
      const order = await Order.findOne({ razorpayOrderId });
      if (order && order.paymentStatus !== 'PAID') {
        order.paymentStatus = 'FAILED';
        order.statusHistory.push({
          status: order.orderStatus,
          timestamp: new Date(),
          note: `Payment failed: ${paymentEntity?.error_description || 'Gateway error'}`,
          updatedBy: 'Razorpay Webhook',
        });
        await order.save();

        // Release inventory if reserved
        for (const item of order.items) {
          if (item.inventoryId) {
            await Inventory.findByIdAndUpdate(item.inventoryId, {
              $inc: { quantity: item.quantity },
            });
          }
        }

        await Payment.findOneAndUpdate(
          { razorpayOrderId },
          {
            status: 'FAILED',
            errorCode: paymentEntity?.error_code,
            errorDescription: paymentEntity?.error_description,
          }
        );
      }
    }

    return { success: true, message: `Webhook processed successfully: ${eventType}` };
  }
}
