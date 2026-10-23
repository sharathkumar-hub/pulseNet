import { Request, Response } from 'express';
import { BloodBank } from '../models/BloodBank.js';
import { realtimeService } from '../services/realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';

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
    const bloodBank = await BloodBank.findById(req.params.id);
    if (!bloodBank) {
      res.status(404).json({ success: false, message: 'Blood bank facility not found' });
      return;
    }
    res.status(200).json({ success: true, bloodBank });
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

    const bloodBank = await BloodBank.findById(id);
    if (!bloodBank) {
      res.status(404).json({ success: false, message: 'Blood bank facility not found' });
      return;
    }

    const existingIndex = bloodBank.bloodInventory.findIndex((item) => item.bloodGroup === bloodGroup);
    const previousUnits = existingIndex >= 0 ? bloodBank.bloodInventory[existingIndex].units : 0;

    if (existingIndex >= 0) {
      bloodBank.bloodInventory[existingIndex].units = Math.max(0, units);
      bloodBank.bloodInventory[existingIndex].lastUpdated = new Date();
    } else {
      bloodBank.bloodInventory.push({
        bloodGroup,
        units: Math.max(0, units),
        lastUpdated: new Date(),
      });
    }

    await bloodBank.save();

    // Broadcast SSE realtime update
    realtimeService.broadcast('BLOOD_INVENTORY_UPDATED', {
      bloodBankId: id,
      bloodBankName: bloodBank.name,
      bloodGroup,
      units: Math.max(0, units),
      timestamp: new Date().toISOString(),
    });

    // Write audit log
    await AuditLog.create({
      action: 'BLOOD_BANK_STOCK_UPDATE',
      actorRole: (req as any).user?.role || 'HOSPITAL_STAFF',
      actorName: (req as any).user?.name || 'Authorized Blood Bank Operator',
      targetId: id,
      targetType: 'BloodBank',
      previousState: { bloodGroup, units: previousUnits },
      newState: { bloodGroup, units: Math.max(0, units) },
      metadata: { facilityName: bloodBank.name },
      ipAddress: req.ip,
    }).catch((err) => console.warn('[PulseNet Audit] Blood bank update log warning:', err.message));

    res.status(200).json({
      success: true,
      message: `Updated ${bloodGroup} reserve to ${units} units.`,
      bloodInventory: bloodBank.bloodInventory,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
