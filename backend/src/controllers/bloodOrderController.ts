import { Request, Response } from 'express';
import { BloodOrder, BloodOrderStage } from '../models/BloodOrder.js';
import { realtimeService } from '../services/realtimeService.js';
import { createNotification } from './notificationController.js';

export async function getBloodOrders(req: Request, res: Response): Promise<void> {
  try {
    const orders = await BloodOrder.find().sort({ createdAt: -1 });
    const formatted = orders.map((o) => ({
      id: o.orderId,
      bloodGroup: o.bloodGroup,
      units: o.units,
      patientName: o.patientName,
      hospitalName: o.hospitalName,
      urgencyPriority: o.urgencyPriority,
      currentStage: o.currentStage,
      provider: o.provider,
      deliveryPartner: o.deliveryPartner,
      vehicle: o.vehicle,
      originLat: o.originCoordinates?.[1] || 12.9800,
      originLng: o.originCoordinates?.[0] || 77.6050,
      destLat: o.destCoordinates?.[1] || 12.9716,
      destLng: o.destCoordinates?.[0] || 77.5946,
      vehicleLat: o.vehicleCoordinates?.[1] || 12.9760,
      vehicleLng: o.vehicleCoordinates?.[0] || 77.5990,
      createdAt: o.createdAt.toLocaleDateString(),
      estimatedDeliveryTime: o.estimatedDeliveryTime,
      distanceRemainingKm: o.distanceRemainingKm,
      activityLogs: o.activityLogs,
    }));
    res.status(200).json({ success: true, orders: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getBloodOrderById(req: Request, res: Response): Promise<void> {
  try {
    const order = await BloodOrder.findOne({ orderId: req.params.id });
    if (!order) {
      res.status(404).json({ success: false, message: 'Blood order not found' });
      return;
    }
    const formatted = {
      id: order.orderId,
      bloodGroup: order.bloodGroup,
      units: order.units,
      patientName: order.patientName,
      hospitalName: order.hospitalName,
      urgencyPriority: order.urgencyPriority,
      currentStage: order.currentStage,
      provider: order.provider,
      deliveryPartner: order.deliveryPartner,
      vehicle: order.vehicle,
      originLat: order.originCoordinates?.[1] || 12.9800,
      originLng: order.originCoordinates?.[0] || 77.6050,
      destLat: order.destCoordinates?.[1] || 12.9716,
      destLng: order.destCoordinates?.[0] || 77.5946,
      vehicleLat: order.vehicleCoordinates?.[1] || 12.9760,
      vehicleLng: order.vehicleCoordinates?.[0] || 77.5990,
      createdAt: order.createdAt.toLocaleDateString(),
      estimatedDeliveryTime: order.estimatedDeliveryTime,
      distanceRemainingKm: order.distanceRemainingKm,
      activityLogs: order.activityLogs,
    };
    res.status(200).json({ success: true, order: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function createBloodOrder(req: Request, res: Response): Promise<void> {
  try {
    const { bloodGroup, units, patientName, hospitalName, urgencyPriority, originLat, originLng, destLat, destLng } = req.body;

    if (!bloodGroup || !patientName || !hospitalName) {
      res.status(400).json({ success: false, message: 'bloodGroup, patientName, and hospitalName are required.' });
      return;
    }

    const orderId = `#BLD-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = new BloodOrder({
      orderId,
      userId: req.user?.id,
      bloodGroup,
      units: units || 1,
      patientName,
      hospitalName,
      urgencyPriority: urgencyPriority || 'HIGH EMERGENCY',
      currentStage: 'OUT_FOR_DELIVERY',
      originCoordinates: [originLng || 77.6050, originLat || 12.9800],
      destCoordinates: [destLng || 77.5946, destLat || 12.9716],
      vehicleCoordinates: [originLng ? originLng - 0.005 : 77.5990, originLat ? originLat - 0.004 : 12.9760],
      estimatedDeliveryTime: 'In 18 mins',
      distanceRemainingKm: 2.8,
      activityLogs: [
        { id: 'l1', timestamp: 'Just now', title: 'Order Placed', description: `Emergency request for ${units || 1} Units of ${bloodGroup} Blood.`, completed: true },
        { id: 'l2', timestamp: '1 min ago', title: 'Request Confirmed', description: 'City Care Blood Bank accepted reserve dispatch.', completed: true },
        { id: 'l3', timestamp: '2 mins ago', title: 'Blood Prepared', description: 'Cross-matched and sealed in cold-chain box.', completed: true },
        { id: 'l4', timestamp: '3 mins ago', title: 'Picked Up', description: 'Delivery partner Rahul Kumar picked up package.', completed: true },
        { id: 'l5', timestamp: 'En route', title: 'Out for Delivery', description: 'Partner moving with vehicle KA 01 AB 1234.', completed: true },
        { id: 'l6', timestamp: 'ETA 18m', title: 'Delivered to Hospital', description: 'Attendant signature verification pending.', completed: false },
      ],
    });

    await newOrder.save();

    realtimeService.broadcast('ORDER_CREATED', {
      orderId: newOrder._id.toString(),
      orderNumber: newOrder.orderId,
      bloodGroup: newOrder.bloodGroup,
      units: newOrder.units,
      patientName: newOrder.patientName,
      hospitalName: newOrder.hospitalName,
      currentStage: newOrder.currentStage,
      type: 'BLOOD',
    });

    createNotification({
      targetRole: 'HOSPITAL',
      title: `Emergency Blood Dispatch: ${newOrder.orderId}`,
      message: `${newOrder.units} Units of ${newOrder.bloodGroup} allocated for ${newOrder.patientName} at ${newOrder.hospitalName}.`,
      type: 'BLOOD',
    }).catch(() => {});

    if (newOrder.userId) {
      createNotification({
        userId: newOrder.userId,
        targetRole: 'PATIENT',
        title: `Blood Dispatch Confirmed (${newOrder.orderId})`,
        message: `${newOrder.units} Units of ${newOrder.bloodGroup} blood en-route to ${newOrder.hospitalName}.`,
        type: 'BLOOD',
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Blood order created and saved to MongoDB.',
      order: {
        id: newOrder.orderId,
        bloodGroup: newOrder.bloodGroup,
        units: newOrder.units,
        patientName: newOrder.patientName,
        hospitalName: newOrder.hospitalName,
        urgencyPriority: newOrder.urgencyPriority,
        currentStage: newOrder.currentStage,
        provider: newOrder.provider,
        deliveryPartner: newOrder.deliveryPartner,
        vehicle: newOrder.vehicle,
        originLat: newOrder.originCoordinates[1],
        originLng: newOrder.originCoordinates[0],
        destLat: newOrder.destCoordinates[1],
        destLng: newOrder.destCoordinates[0],
        vehicleLat: newOrder.vehicleCoordinates[1],
        vehicleLng: newOrder.vehicleCoordinates[0],
        createdAt: 'Just now',
        estimatedDeliveryTime: newOrder.estimatedDeliveryTime,
        distanceRemainingKm: newOrder.distanceRemainingKm,
        activityLogs: newOrder.activityLogs,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Failed to create blood order: ${err.message}` });
  }
}

export async function advanceOrderStage(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const stages: BloodOrderStage[] = ['PLACED', 'CONFIRMED', 'PREPARED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED'];

    const order = await BloodOrder.findOne({ orderId: id });
    if (!order) {
      res.status(404).json({ success: false, message: 'Blood order not found' });
      return;
    }

    const currentIndex = stages.indexOf(order.currentStage);
    const nextIndex = Math.min(stages.length - 1, currentIndex + 1);
    const nextStage = stages[nextIndex];

    order.currentStage = nextStage;
    order.distanceRemainingKm = nextStage === 'DELIVERED' ? 0 : Math.max(0.5, order.distanceRemainingKm - 1.2);
    order.activityLogs = order.activityLogs.map((log, idx) => {
      if (idx <= nextIndex) {
        return { ...log, completed: true };
      }
      return log;
    });

    await order.save();

    realtimeService.broadcast('ORDER_STATUS_UPDATED', {
      orderId: order._id.toString(),
      orderNumber: order.orderId,
      orderStatus: nextStage,
      type: 'BLOOD',
      distanceRemainingKm: order.distanceRemainingKm,
    });

    if (order.userId) {
      createNotification({
        userId: order.userId,
        targetRole: 'PATIENT',
        title: `Blood Dispatch Stage: ${nextStage.replace(/_/g, ' ')}`,
        message: `Order ${order.orderId} is now at stage ${nextStage.replace(/_/g, ' ')}. Estimated delivery: ${order.estimatedDeliveryTime}.`,
        type: 'BLOOD',
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      message: `Advanced order stage to ${nextStage}`,
      order: {
        id: order.orderId,
        currentStage: order.currentStage,
        distanceRemainingKm: order.distanceRemainingKm,
        activityLogs: order.activityLogs,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
