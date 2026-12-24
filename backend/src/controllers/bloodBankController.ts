import { Request, Response } from 'express';
import { BloodBank } from '../models/BloodBank.js';
import { BloodOrder } from '../models/BloodOrder.js';
import { EmergencyRequest } from '../models/EmergencyRequest.js';
import { realtimeService } from '../services/realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';
import { createNotification } from './notificationController.js';

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export async function getBloodBanks(req: Request, res: Response): Promise<void> {
  try {
    const rawBloodBanks = await BloodBank.find().sort({ name: 1 });
    const bloodBanks = rawBloodBanks.map((b) => ({
      id: b._id.toString(),
      name: b.name,
      type: 'blood_bank' as const,
      address: b.address,
      locality: b.address,
      phone: b.phone,
      emergencyLine: b.phone,
      rating: 4.9,
      openStatus: 'OPEN_24_7' as const,
      availableBloodGroups: b.bloodInventory?.filter((i) => i.units > 0).map((i) => i.bloodGroup) || [],
      unitsAvailable: b.bloodInventory?.reduce((acc, curr) => acc + curr.units, 0) || 0,
      operatingHours: b.operatingHours,
      lat: b.location?.coordinates?.[1] || 15.4298,
      lng: b.location?.coordinates?.[0] || 75.6329,
      verified: b.isVerified,
      lastUpdated: 'Live bank reserve',
      distanceKm: 0,
      updatedMinutesAgo: 3,
    }));
    res.status(200).json({ success: true, bloodBanks });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getBloodBankById(req: Request, res: Response): Promise<void> {
  try {
    let bloodBank = await BloodBank.findById(req.params.id);
    if (!bloodBank) {
      bloodBank = await BloodBank.findOne({ ownerId: req.params.id });
    }
    if (!bloodBank) {
      res.status(404).json({ success: false, message: 'Blood bank facility not found' });
      return;
    }
    res.status(200).json({ success: true, bloodBank });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getMyBloodBank(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    let bloodBank = await BloodBank.findOne({ ownerId: userId });

    // If unassigned, find matching by name or assign first unassigned
    if (!bloodBank) {
      const userOrg = (req.user as any)?.organizationName;
      if (userOrg) {
        bloodBank = await BloodBank.findOne({ name: { $regex: userOrg, $options: 'i' } });
      }
      if (!bloodBank) {
        bloodBank = await BloodBank.findOne({ ownerId: { $exists: false } });
      }
      if (!bloodBank) {
        bloodBank = await BloodBank.findOne();
      }

      if (bloodBank && !bloodBank.ownerId) {
        bloodBank.ownerId = userId as any;
        await bloodBank.save();
      }
    }

    if (!bloodBank) {
      res.status(404).json({ success: false, message: 'No registered blood facility found.' });
      return;
    }

    // Ensure all 8 blood groups exist in inventory
    const existingGroups = new Set(bloodBank.bloodInventory.map((i) => i.bloodGroup));
    let modified = false;
    for (const group of VALID_BLOOD_GROUPS) {
      if (!existingGroups.has(group as any)) {
        bloodBank.bloodInventory.push({
          bloodGroup: group as any,
          units: 0,
          lastUpdated: new Date(),
        });
        modified = true;
      }
    }
    if (modified) {
      await bloodBank.save();
    }

    res.status(200).json({
      success: true,
      bloodBank: {
        id: bloodBank._id.toString(),
        name: bloodBank.name,
        address: bloodBank.address,
        phone: bloodBank.phone,
        operatingHours: bloodBank.operatingHours,
        isVerified: bloodBank.isVerified,
        lat: bloodBank.location?.coordinates?.[1] || 12.973,
        lng: bloodBank.location?.coordinates?.[0] || 77.652,
      },
      bloodInventory: bloodBank.bloodInventory,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateBloodInventory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { bloodGroup, units } = req.body;

    if (!bloodGroup || typeof units !== 'number') {
      res.status(400).json({ success: false, message: 'bloodGroup and units (number) are required.' });
      return;
    }

    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      res.status(400).json({
        success: false,
        message: `Invalid blood group. Supported groups: ${VALID_BLOOD_GROUPS.join(', ')}`,
      });
      return;
    }

    let bloodBank = await BloodBank.findById(id);
    if (!bloodBank) {
      bloodBank = await BloodBank.findOne({ ownerId: id });
    }
    if (!bloodBank && req.user?.id) {
      bloodBank = await BloodBank.findOne({ ownerId: req.user.id });
    }
    if (!bloodBank) {
      bloodBank = await BloodBank.findOne();
    }

    if (!bloodBank) {
      res.status(404).json({ success: false, message: 'Blood bank facility not found' });
      return;
    }

    const cleanUnits = Math.max(0, units);
    const existingIndex = bloodBank.bloodInventory.findIndex((item) => item.bloodGroup === bloodGroup);
    const previousUnits = existingIndex >= 0 ? bloodBank.bloodInventory[existingIndex].units : 0;

    if (existingIndex >= 0) {
      bloodBank.bloodInventory[existingIndex].units = cleanUnits;
      bloodBank.bloodInventory[existingIndex].lastUpdated = new Date();
    } else {
      bloodBank.bloodInventory.push({
        bloodGroup,
        units: cleanUnits,
        lastUpdated: new Date(),
      });
    }

    await bloodBank.save();

    // Broadcast SSE realtime update
    realtimeService.broadcast('BLOOD_INVENTORY_UPDATED', {
      bloodBankId: bloodBank._id.toString(),
      bloodBankName: bloodBank.name,
      bloodGroup,
      units: cleanUnits,
      timestamp: new Date().toISOString(),
    });

    // If units drop below 3, warn hospital/blood bank operator
    if (cleanUnits <= 2) {
      createNotification({
        userId: req.user?.id,
        targetRole: 'BLOOD_BANK',
        title: `Low Blood Reserve: ${bloodGroup}`,
        message: `${bloodGroup} blood units are critically low (${cleanUnits} units remaining) at ${bloodBank.name}.`,
        type: 'BLOOD',
      }).catch(() => {});
    }

    // Write audit log
    await AuditLog.create({
      action: 'BLOOD_BANK_STOCK_UPDATE',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'BLOOD_BANK',
      actorName: req.user?.name || 'Blood Bank Operator',
      targetId: bloodBank._id.toString(),
      targetType: 'BloodBank',
      previousState: { bloodGroup, units: previousUnits },
      newState: { bloodGroup, units: cleanUnits },
      metadata: { facilityName: bloodBank.name },
      ipAddress: req.ip,
    }).catch(() => {});

    res.status(200).json({
      success: true,
      message: `Updated ${bloodGroup} reserve to ${cleanUnits} units at ${bloodBank.name}.`,
      bloodInventory: bloodBank.bloodInventory,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function deleteOrZeroBloodGroup(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const bloodGroup = req.params.bloodGroup as string;

    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      res.status(400).json({ success: false, message: 'Invalid blood group.' });
      return;
    }

    let bloodBank = await BloodBank.findById(id);
    if (!bloodBank) {
      bloodBank = await BloodBank.findOne({ ownerId: id });
    }
    if (!bloodBank && req.user?.id) {
      bloodBank = await BloodBank.findOne({ ownerId: req.user.id });
    }

    if (!bloodBank) {
      res.status(404).json({ success: false, message: 'Blood bank facility not found.' });
      return;
    }

    const idx = bloodBank.bloodInventory.findIndex((item) => item.bloodGroup === bloodGroup);
    if (idx >= 0) {
      bloodBank.bloodInventory[idx].units = 0;
      bloodBank.bloodInventory[idx].lastUpdated = new Date();
      await bloodBank.save();
    }

    realtimeService.broadcast('BLOOD_INVENTORY_UPDATED', {
      bloodBankId: bloodBank._id.toString(),
      bloodBankName: bloodBank.name,
      bloodGroup,
      units: 0,
      deactivated: true,
      timestamp: new Date().toISOString(),
    });

    res.status(200).json({
      success: true,
      message: `${bloodGroup} blood units marked as depleted (0 units).`,
      bloodInventory: bloodBank.bloodInventory,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getBloodRequests(req: Request, res: Response): Promise<void> {
  try {
    const [orders, emergencies] = await Promise.all([
      BloodOrder.find().sort({ createdAt: -1 }).limit(50),
      EmergencyRequest.find({ type: 'BLOOD' }).sort({ createdAt: -1 }).limit(50),
    ]);

    res.status(200).json({
      success: true,
      orders,
      emergencies,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
