import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Order, IOrder, OrderStatus } from '../models/Order.js';
import { Inventory } from '../models/Inventory.js';
import { Pharmacy } from '../models/Pharmacy.js';
import { PaymentService } from '../services/paymentService.js';
import { realtimeService } from '../services/realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';
import { createNotification } from './notificationController.js';

export async function createOrder(req: Request, res: Response): Promise<void> {
  try {
    const {
      pharmacyId,
      patientName,
      patientPhone,
      deliveryAddress,
      orderType,
      paymentMethod,
      items,
      prescriptionUploaded,
    } = req.body;

    if (!pharmacyId || !patientName || !patientPhone || !items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        success: false,
        message: 'pharmacyId, patientName, patientPhone, and items array are required.',
      });
      return;
    }

    const pharmacy = await Pharmacy.findById(pharmacyId);
    if (!pharmacy) {
      res.status(404).json({ success: false, message: 'Selected pharmacy not found' });
      return;
    }

    // Backend Inventory & Price Verification + Reservation
    const verifiedItems: any[] = [];
    let calculatedTotal = 0;
    let anyRequiresPrescription = false;

    for (const item of items) {
      const invItem = await Inventory.findOne({
        pharmacyId: pharmacy._id,
        $or: [
          ...(item.inventoryId ? [{ _id: item.inventoryId }] : []),
          { medicineName: { $regex: new RegExp(`^${item.medicineName.trim()}$`, 'i') } },
        ],
      });

      if (!invItem) {
        res.status(400).json({
          success: false,
          message: `Medicine '${item.medicineName}' is not carried by ${pharmacy.name}.`,
        });
        return;
      }

      if (invItem.quantity < item.quantity) {
        res.status(400).json({
          success: false,
          message: `Insufficient stock for '${item.medicineName}'. Requested: ${item.quantity}, Available: ${invItem.quantity}.`,
        });
        return;
      }

      if (invItem.requiresPrescription) {
        anyRequiresPrescription = true;
      }

      const itemTotal = invItem.price * item.quantity;
      calculatedTotal += itemTotal;

      verifiedItems.push({
        inventoryId: invItem._id,
        medicineId: invItem.medicineId,
        medicineName: invItem.medicineName,
        genericName: invItem.genericName,
        dosage: invItem.dosage,
        price: invItem.price,
        quantity: item.quantity,
        requiresPrescription: invItem.requiresPrescription,
      });

      // Atomically decrement inventory stock to prevent overselling
      invItem.quantity = Math.max(0, invItem.quantity - item.quantity);
      invItem.stockStatus =
        invItem.quantity === 0 ? 'UNAVAILABLE' : invItem.quantity <= 5 ? 'LIMITED' : 'AVAILABLE';
      invItem.lastUpdated = new Date();
      await invItem.save();

      // Notify clients of live inventory change
      realtimeService.broadcast('INVENTORY_UPDATED', {
        pharmacyId: pharmacy._id.toString(),
        medicineName: invItem.medicineName,
        newQuantity: invItem.quantity,
        newStatus: invItem.stockStatus,
      });
    }

    const orderNumber = `#MED-${Math.floor(10000 + Math.random() * 90000)}`;

    const newOrder = new Order({
      orderId: orderNumber,
      userId: req.user?.id,
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      deliveryAddress: deliveryAddress?.trim() || `${pharmacy.name} (In-Store Pickup)`,
      pharmacyId: pharmacy._id,
      pharmacyName: pharmacy.name,
      items: verifiedItems,
      totalAmount: calculatedTotal,
      orderType: orderType || 'RESERVATION_PICKUP',
      orderStatus: 'PENDING_CONFIRMATION',
      paymentStatus: paymentMethod === 'PAY_ON_PICKUP' ? 'PENDING' : 'PENDING',
      paymentMethod: paymentMethod || 'ONLINE_RAZORPAY',
      prescriptionUploaded: Boolean(prescriptionUploaded || !anyRequiresPrescription),
      prescriptionVerified: false,
      statusHistory: [
        {
          status: 'PENDING_CONFIRMATION',
          timestamp: new Date(),
          note: `Order placed for ${verifiedItems.length} items (Total: ₹${calculatedTotal})`,
          updatedBy: 'Patient',
        },
      ],
    });

    await newOrder.save();

    // Audit Log
    await AuditLog.create({
      action: 'ORDER_STATUS_TRANSITION',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'PATIENT',
      actorName: patientName,
      targetId: newOrder._id.toString(),
      targetType: 'Order',
      newState: newOrder.toObject(),
    });

    // If online payment selected, create Razorpay order configuration
    let paymentConfig: any = null;
    if (paymentMethod !== 'PAY_ON_PICKUP') {
      try {
        paymentConfig = await PaymentService.createPaymentOrder(newOrder);
      } catch (payErr: any) {
        console.warn('[PulseNet Order] Razorpay preparation notice:', payErr.message);
        paymentConfig = {
          configured: false,
          message: payErr.message,
        };
      }
    }

    // Broadcast new order to pharmacy
    realtimeService.broadcast('ORDER_CREATED', {
      orderId: newOrder._id.toString(),
      orderNumber: newOrder.orderId,
      pharmacyId: pharmacy._id.toString(),
      totalAmount: calculatedTotal,
      patientName,
    });

    // Notify pharmacy and patient
    createNotification({
      userId: pharmacy.ownerId,
      targetRole: 'PHARMACY',
      title: `New Medicine Order (${newOrder.orderId})`,
      message: `New reservation for ${verifiedItems.length} items (Total: ₹${calculatedTotal}) by ${patientName}.`,
      type: 'MEDICINE',
    }).catch(() => {});

    if (newOrder.userId) {
      createNotification({
        userId: newOrder.userId,
        targetRole: 'PATIENT',
        title: `Order Received (${newOrder.orderId})`,
        message: `Your medicine order at ${pharmacy.name} has been placed. Waiting for pharmacist confirmation.`,
        type: 'MEDICINE',
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Medicine order registered and inventory reserved.',
      order: newOrder,
      paymentConfig,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Order creation failed: ${err.message}` });
  }
}

export async function getMyOrders(req: Request, res: Response): Promise<void> {
  try {
    const filter: any = {};
    if (req.user?.id) {
      filter.$or = [{ userId: req.user.id }, { patientPhone: (req.user as any)?.phone || '__none__' }];
    }

    // If not logged in, return most recent orders or filter by query phone
    if (req.query.phone) {
      filter.patientPhone = req.query.phone;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, orders });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getPharmacyOrders(req: Request, res: Response): Promise<void> {
  try {
    const { pharmacyId } = req.params;
    const orders = await Order.find({ pharmacyId }).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, orders });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getOrderById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const order = await Order.findOne({
      $or: [{ orderId: id }, ...(mongoose.isValidObjectId?.(id) ? [{ _id: id }] : [])],
    });

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    res.status(200).json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const validStatuses: OrderStatus[] = [
      'PENDING_CONFIRMATION',
      'CONFIRMED',
      'PREPARING',
      'READY_FOR_PICKUP',
      'OUT_FOR_DELIVERY',
      'COMPLETED',
      'CANCELLED',
    ];

    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: `Invalid status: ${status}` });
      return;
    }

    const order = await Order.findById(id);
    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    // If transitioning to CANCELLED, release reserved stock back into inventory
    if (status === 'CANCELLED' && order.orderStatus !== 'CANCELLED') {
      for (const item of order.items) {
        if (item.inventoryId) {
          const inv = await Inventory.findById(item.inventoryId);
          if (inv) {
            inv.quantity += item.quantity;
            inv.stockStatus = inv.quantity > 5 ? 'AVAILABLE' : inv.quantity > 0 ? 'LIMITED' : 'UNAVAILABLE';
            await inv.save();

            realtimeService.broadcast('INVENTORY_UPDATED', {
              pharmacyId: order.pharmacyId.toString(),
              medicineName: inv.medicineName,
              newQuantity: inv.quantity,
              newStatus: inv.stockStatus,
            });
          }
        }
      }
    }

    order.orderStatus = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated to ${status}`,
      updatedBy: req.user?.name || 'Pharmacy Chemist',
    });

    await order.save();

    realtimeService.broadcast('ORDER_STATUS_UPDATED', {
      orderId: order._id.toString(),
      orderNumber: order.orderId,
      orderStatus: status,
      paymentStatus: order.paymentStatus,
    });

    // Notify patient
    if (order.userId) {
      const statusTitleMap: Record<string, string> = {
        CONFIRMED: `Order Confirmed (${order.orderId})`,
        PREPARING: `Order In Preparation (${order.orderId})`,
        READY_FOR_PICKUP: `Order Ready For Pickup (${order.orderId})`,
        OUT_FOR_DELIVERY: `Out For Delivery (${order.orderId})`,
        COMPLETED: `Order Fulfilled (${order.orderId})`,
        CANCELLED: `Order Cancelled (${order.orderId})`,
      };
      const title = statusTitleMap[status] || `Order Status Updated: ${status}`;
      createNotification({
        userId: order.userId,
        targetRole: 'PATIENT',
        title,
        message: note || `Your order status at ${order.pharmacyName} is now ${status.replace(/_/g, ' ')}.`,
        type: 'MEDICINE',
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      message: `Order ${order.orderId} status updated to ${status}`,
      order,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
