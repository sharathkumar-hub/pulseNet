import { Request, Response } from 'express';
import { PaymentService } from '../services/paymentService.js';
import { Order } from '../models/Order.js';

export async function getPaymentConfig(req: Request, res: Response): Promise<void> {
  const config = PaymentService.getPublicConfig();
  res.status(200).json({
    success: true,
    ...config,
  });
}

export async function createPaymentOrder(req: Request, res: Response): Promise<void> {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      res.status(400).json({ success: false, message: 'orderId is required' });
      return;
    }

    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    const paymentConfig = await PaymentService.createPaymentOrder(order);
    res.status(200).json({
      success: true,
      ...paymentConfig,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function verifyPayment(req: Request, res: Response): Promise<void> {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({
        success: false,
        verified: false,
        message: 'razorpayOrderId, razorpayPaymentId, and razorpaySignature are required.',
      });
      return;
    }

    const result = await PaymentService.verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ success: false, verified: false, message: err.message });
  }
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  try {
    const signature = req.headers['x-razorpay-signature'] as string;
    const rawBody = (req as any).rawBody || JSON.stringify(req.body);

    if (!signature) {
      res.status(400).json({ success: false, message: 'Missing x-razorpay-signature header' });
      return;
    }

    const result = await PaymentService.processWebhook(rawBody, signature, req.body);
    res.status(200).json(result);
  } catch (err: any) {
    console.error('[PulseNet Webhook Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
}
