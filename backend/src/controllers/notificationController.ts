import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Notification, INotification } from '../models/Notification.js';
import { realtimeService } from '../services/realtimeService.js';

export async function createNotification(params: {
  userId?: string | mongoose.Types.ObjectId;
  targetRole?: string;
  title: string;
  message: string;
  type?: 'EMERGENCY' | 'BLOOD' | 'MEDICINE' | 'SYSTEM';
  actionUrl?: string;
}): Promise<INotification> {
  const notif = new Notification({
    userId: params.userId,
    targetRole: params.targetRole,
    title: params.title,
    message: params.message,
    type: params.type || 'SYSTEM',
    actionUrl: params.actionUrl,
    read: false,
  });

  await notif.save();

  // Broadcast realtime event
  realtimeService.broadcast('NOTIFICATION_CREATED', {
    id: notif._id.toString(),
    userId: params.userId?.toString(),
    targetRole: params.targetRole,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    actionUrl: notif.actionUrl,
    read: false,
    createdAt: notif.createdAt.toISOString(),
  });

  return notif;
}

export async function getNotifications(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const filter: any = {
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(userRole ? [{ targetRole: userRole }] : []),
        { targetRole: 'ALL' },
      ],
    };

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = notifications.filter((n) => !n.read).length;

    res.status(200).json({
      success: true,
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        userId: n.userId?.toString(),
        targetRole: n.targetRole,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
        actionUrl: n.actionUrl,
        createdAt: n.createdAt.toISOString(),
      })),
      unreadCount,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function markNotificationAsRead(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const notif = await Notification.findByIdAndUpdate(id, { read: true }, { new: true });
    if (!notif) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Notification marked as read' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function markAllNotificationsAsRead(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const filter: any = {
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(userRole ? [{ targetRole: userRole }] : []),
      ],
    };

    await Notification.updateMany(filter, { read: true });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

