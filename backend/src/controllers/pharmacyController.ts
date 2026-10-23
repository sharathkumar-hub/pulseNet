import { Request, Response } from 'express';
import { Pharmacy } from '../models/Pharmacy.js';
import { Inventory } from '../models/Inventory.js';
import { Medicine } from '../models/Medicine.js';
import { realtimeService } from '../services/realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';

export async function getPharmacies(req: Request, res: Response): Promise<void> {
  try {
    const rawPharmacies = await Pharmacy.find().sort({ name: 1 });
    const pharmacies = rawPharmacies.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      address: p.address,
      locality: p.address,
      phone: p.phone,
      emergencyLine: p.phone,
      rating: 4.7,
      openNow: p.isOpen,
      operatingHours: p.operatingHours,
      lat: p.location?.coordinates?.[1] || 15.4298,
      lng: p.location?.coordinates?.[0] || 75.6329,
      verified: p.isVerified,
      totalInventoryCount: 20,
      distanceKm: 0,
      updatedMinutesAgo: 1,
    }));
    res.status(200).json({ success: true, pharmacies });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getPharmacyById(req: Request, res: Response): Promise<void> {
  try {
    const pharmacy = await Pharmacy.findById(req.params.id);
    if (!pharmacy) {
      res.status(404).json({ success: false, message: 'Pharmacy not found' });
      return;
    }
    const inventory = await Inventory.find({ pharmacyId: pharmacy._id });
    res.status(200).json({ success: true, pharmacy, inventory });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getPharmacyInventory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const inventory = await Inventory.find({ pharmacyId: id }).sort({ medicineName: 1 });
    res.status(200).json({ success: true, inventory });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getAllMedicines(req: Request, res: Response): Promise<void> {
  try {
    const query = (req.query.q as string) || '';
    const category = (req.query.category as string) || '';

    const filter: any = {};
    if (query) {
      filter.$or = [
        { medicineName: { $regex: query, $options: 'i' } },
        { genericName: { $regex: query, $options: 'i' } },
      ];
    }
    if (category && category !== 'ALL') {
      filter.category = category;
    }

    // Retrieve active inventory joined with pharmacy info
    const inventoryItems = await Inventory.find(filter).populate('pharmacyId');
    
    const formatted = inventoryItems.map((inv: any) => ({
      id: inv._id.toString(),
      medicineId: inv.medicineId?.toString() || inv._id.toString(),
      name: inv.medicineName,
      genericName: inv.genericName,
      category: inv.category,
      dosage: inv.dosage,
      price: inv.price,
      requiresPrescription: inv.requiresPrescription,
      stockQuantity: inv.quantity,
      stockStatus: inv.stockStatus,
      pharmacyId: inv.pharmacyId?._id?.toString(),
      pharmacyName: inv.pharmacyId?.name || 'Local Pharmacy',
      pharmacyAddress: inv.pharmacyId?.address || '',
      pharmacyPhone: inv.pharmacyId?.phone || '',
      pharmacyLocality: inv.pharmacyId?.address || 'Central Metro',
      pharmacyOperatingHours: inv.pharmacyId?.operatingHours || '24/7',
      pharmacyLat: inv.pharmacyId?.location?.coordinates?.[1] || 15.4298,
      pharmacyLng: inv.pharmacyId?.location?.coordinates?.[0] || 75.6329,
      updatedMinutesAgo: Math.max(
        0,
        Math.round((Date.now() - new Date(inv.lastUpdated || inv.updatedAt).getTime()) / 60000)
      ),
    }));

    res.status(200).json({ success: true, medicines: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updatePharmacyInventory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { medicineId, medicineName, quantity, stockStatus, price } = req.body;

    if (!medicineName || typeof quantity !== 'number') {
      res.status(400).json({ success: false, message: 'medicineName and quantity (number) are required.' });
      return;
    }

    let inv = await Inventory.findOne({
      pharmacyId: id,
      medicineName: { $regex: new RegExp(`^${medicineName.trim()}$`, 'i') },
    });

    const calculatedStatus =
      stockStatus ||
      (quantity === 0 ? 'UNAVAILABLE' : quantity <= 5 ? 'LIMITED' : 'AVAILABLE');

    const previousQuantity = inv ? inv.quantity : 0;
    const previousStatus = inv ? inv.stockStatus : 'UNAVAILABLE';

    if (inv) {
      inv.quantity = Math.max(0, quantity);
      inv.stockStatus = calculatedStatus;
      if (typeof price === 'number') inv.price = price;
      inv.lastUpdated = new Date();
      await inv.save();
    } else {
      inv = new Inventory({
        pharmacyId: id,
        medicineId,
        medicineName: medicineName.trim(),
        genericName: req.body.genericName || medicineName.trim(),
        category: req.body.category || 'Emergency Care',
        dosage: req.body.dosage || 'Standard',
        price: price || 150,
        quantity: Math.max(0, quantity),
        stockStatus: calculatedStatus,
        requiresPrescription: Boolean(req.body.requiresPrescription),
        lastUpdated: new Date(),
      });
      await inv.save();
    }

    // Broadcast realtime event to all connected clients
    realtimeService.broadcast('INVENTORY_UPDATED', {
      pharmacyId: id,
      medicineName: inv.medicineName,
      newQuantity: inv.quantity,
      newStatus: inv.stockStatus,
      price: inv.price,
      timestamp: new Date().toISOString(),
    });

    // Record audit log
    await AuditLog.create({
      action: 'INVENTORY_STOCK_UPDATE',
      actorRole: (req as any).user?.role || 'PHARMACIST',
      actorName: (req as any).user?.name || 'Verified Pharmacist',
      targetId: inv._id.toString(),
      targetType: 'Inventory',
      previousState: { quantity: previousQuantity, status: previousStatus },
      newState: { quantity: inv.quantity, status: inv.stockStatus },
      metadata: { pharmacyId: id, medicineName: inv.medicineName },
      ipAddress: req.ip,
    }).catch((err) => console.warn('[PulseNet Audit] Inventory update log warning:', err.message));

    res.status(200).json({
      success: true,
      message: `Updated inventory for ${medicineName}. Current stock: ${inv.quantity} (${inv.stockStatus})`,
      inventoryItem: inv,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
