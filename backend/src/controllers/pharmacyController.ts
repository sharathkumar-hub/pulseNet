import { Request, Response } from 'express';
import { Pharmacy } from '../models/Pharmacy.js';
import { Inventory } from '../models/Inventory.js';
import { Medicine } from '../models/Medicine.js';
import { Order } from '../models/Order.js';
import { realtimeService } from '../services/realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';
import { createNotification } from './notificationController.js';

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
    const inventory = await Inventory.find({ pharmacyId: pharmacy._id }).sort({ medicineName: 1 });
    res.status(200).json({ success: true, pharmacy, inventory });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getPharmacyInventory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    let pharmacy = await Pharmacy.findById(id);
    if (!pharmacy) {
      // Check if id is an ownerId
      pharmacy = await Pharmacy.findOne({ ownerId: id });
    }

    const pharmacyId = pharmacy ? pharmacy._id : id;
    const inventory = await Inventory.find({ pharmacyId }).sort({ medicineName: 1 });
    res.status(200).json({ success: true, inventory });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getMyPharmacy(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    let pharmacy = await Pharmacy.findOne({ ownerId: userId });

    // If no pharmacy currently assigned to this user, match by organizationName or assign first unassigned/available
    if (!pharmacy) {
      const userOrg = (req.user as any)?.organizationName;
      if (userOrg) {
        pharmacy = await Pharmacy.findOne({ name: { $regex: userOrg, $options: 'i' } });
      }
      if (!pharmacy) {
        pharmacy = await Pharmacy.findOne({ ownerId: { $exists: false } });
      }
      if (!pharmacy) {
        pharmacy = await Pharmacy.findOne();
      }

      if (pharmacy && !pharmacy.ownerId) {
        pharmacy.ownerId = userId as any;
        await pharmacy.save();
      }
    }

    if (!pharmacy) {
      res.status(404).json({ success: false, message: 'No registered pharmacy found for your account.' });
      return;
    }

    const inventory = await Inventory.find({ pharmacyId: pharmacy._id }).sort({ medicineName: 1 });

    res.status(200).json({
      success: true,
      pharmacy: {
        id: pharmacy._id.toString(),
        name: pharmacy.name,
        address: pharmacy.address,
        phone: pharmacy.phone,
        operatingHours: pharmacy.operatingHours,
        isOpen: pharmacy.isOpen,
        isVerified: pharmacy.isVerified,
        lat: pharmacy.location?.coordinates?.[1] || 12.972,
        lng: pharmacy.location?.coordinates?.[0] || 77.606,
      },
      inventory: inventory.map((inv) => ({
        id: inv._id.toString(),
        medicineName: inv.medicineName,
        genericName: inv.genericName,
        category: inv.category,
        dosage: inv.dosage,
        price: inv.price,
        quantity: inv.quantity,
        stockStatus: inv.stockStatus,
        requiresPrescription: inv.requiresPrescription,
        lastUpdated: inv.lastUpdated,
      })),
    });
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

    const formatted = inventoryItems
      .filter((inv: any) => inv.pharmacyId) // Only include items with valid pharmacy
      .map((inv: any) => ({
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

export async function addMedicine(req: Request, res: Response): Promise<void> {
  try {
    const {
      name,
      genericName,
      category,
      dosage,
      price,
      quantity,
      requiresPrescription,
    } = req.body;

    if (!name || typeof quantity !== 'number' || typeof price !== 'number') {
      res.status(400).json({ success: false, message: 'name, quantity (number), and price (number) are required.' });
      return;
    }

    // Resolve caller's pharmacy
    const userId = req.user?.id;
    let pharmacy = await Pharmacy.findOne({ ownerId: userId });
    if (!pharmacy && req.user?.role === 'ADMIN' && req.body.pharmacyId) {
      pharmacy = await Pharmacy.findById(req.body.pharmacyId);
    }
    if (!pharmacy) {
      pharmacy = await Pharmacy.findOne();
    }

    if (!pharmacy) {
      res.status(404).json({ success: false, message: 'No registered pharmacy found for your account.' });
      return;
    }

    // Check if item already exists in pharmacy
    let inv = await Inventory.findOne({
      pharmacyId: pharmacy._id,
      medicineName: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
    });

    const parsedQty = Math.max(0, quantity);
    const parsedPrice = Math.max(0, price);
    const calculatedStatus = parsedQty === 0 ? 'UNAVAILABLE' : parsedQty <= 5 ? 'LIMITED' : 'AVAILABLE';

    if (inv) {
      inv.quantity = parsedQty;
      inv.price = parsedPrice;
      inv.stockStatus = calculatedStatus;
      if (dosage) inv.dosage = dosage;
      if (category) inv.category = category;
      if (typeof requiresPrescription === 'boolean') inv.requiresPrescription = requiresPrescription;
      inv.lastUpdated = new Date();
      await inv.save();
    } else {
      inv = new Inventory({
        pharmacyId: pharmacy._id,
        medicineName: name.trim(),
        genericName: genericName?.trim() || name.trim(),
        category: category?.trim() || 'General Emergency',
        dosage: dosage?.trim() || 'Standard Dosage',
        price: parsedPrice,
        quantity: parsedQty,
        stockStatus: calculatedStatus,
        requiresPrescription: Boolean(requiresPrescription),
        lastUpdated: new Date(),
      });
      await inv.save();
    }

    // Broadcast realtime event
    realtimeService.broadcast('INVENTORY_UPDATED', {
      pharmacyId: pharmacy._id.toString(),
      pharmacyName: pharmacy.name,
      medicineName: inv.medicineName,
      genericName: inv.genericName,
      dosage: inv.dosage,
      category: inv.category,
      price: inv.price,
      newQuantity: inv.quantity,
      newStatus: inv.stockStatus,
      requiresPrescription: inv.requiresPrescription,
      timestamp: new Date().toISOString(),
    });

    // Notify if low stock
    if (inv.quantity <= 5) {
      createNotification({
        userId: req.user?.id,
        targetRole: 'PHARMACY',
        title: `Low Stock Warning: ${inv.medicineName}`,
        message: `${inv.medicineName} stock is critically low (${inv.quantity} units remaining). Please restock soon.`,
        type: 'MEDICINE',
      }).catch(() => {});
    }

    // Audit log
    await AuditLog.create({
      action: 'INVENTORY_ADD_ITEM',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'PHARMACY',
      actorName: req.user?.name || 'Pharmacist',
      targetId: inv._id.toString(),
      targetType: 'Inventory',
      newState: inv.toObject(),
      metadata: { pharmacyId: pharmacy._id.toString(), medicineName: inv.medicineName },
      ipAddress: req.ip,
    }).catch(() => {});

    res.status(201).json({
      success: true,
      message: `Successfully added ${inv.medicineName} to inventory.`,
      item: inv,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateMedicine(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { name, genericName, category, dosage, price, quantity, requiresPrescription } = req.body;

    const inv = await Inventory.findById(id);
    if (!inv) {
      res.status(404).json({ success: false, message: 'Medicine inventory record not found' });
      return;
    }

    // Role and ownership verification
    if (req.user?.role !== 'ADMIN') {
      const pharmacy = await Pharmacy.findById(inv.pharmacyId);
      if (pharmacy?.ownerId && pharmacy.ownerId.toString() !== req.user?.id) {
        res.status(403).json({ success: false, message: 'Forbidden. You do not own this pharmacy inventory.' });
        return;
      }
    }

    const previousQuantity = inv.quantity;
    if (name) inv.medicineName = name.trim();
    if (genericName) inv.genericName = genericName.trim();
    if (category) inv.category = category.trim();
    if (dosage) inv.dosage = dosage.trim();
    if (typeof price === 'number') inv.price = Math.max(0, price);
    if (typeof quantity === 'number') {
      inv.quantity = Math.max(0, quantity);
      inv.stockStatus = inv.quantity === 0 ? 'UNAVAILABLE' : inv.quantity <= 5 ? 'LIMITED' : 'AVAILABLE';
    }
    if (typeof requiresPrescription === 'boolean') inv.requiresPrescription = requiresPrescription;
    inv.lastUpdated = new Date();

    await inv.save();

    realtimeService.broadcast('INVENTORY_UPDATED', {
      pharmacyId: inv.pharmacyId.toString(),
      medicineName: inv.medicineName,
      genericName: inv.genericName,
      dosage: inv.dosage,
      category: inv.category,
      price: inv.price,
      newQuantity: inv.quantity,
      newStatus: inv.stockStatus,
      requiresPrescription: inv.requiresPrescription,
      timestamp: new Date().toISOString(),
    });

    if (inv.quantity <= 5) {
      createNotification({
        userId: req.user?.id,
        targetRole: 'PHARMACY',
        title: `Low Stock Warning: ${inv.medicineName}`,
        message: `${inv.medicineName} stock is critically low (${inv.quantity} units remaining).`,
        type: 'MEDICINE',
      }).catch(() => {});
    }

    await AuditLog.create({
      action: 'INVENTORY_STOCK_UPDATE',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'PHARMACY',
      actorName: req.user?.name || 'Pharmacist',
      targetId: inv._id.toString(),
      targetType: 'Inventory',
      previousState: { quantity: previousQuantity },
      newState: { quantity: inv.quantity, price: inv.price, stockStatus: inv.stockStatus },
      metadata: { medicineName: inv.medicineName },
      ipAddress: req.ip,
    }).catch(() => {});

    res.status(200).json({
      success: true,
      message: `Updated ${inv.medicineName}. Current stock: ${inv.quantity} (${inv.stockStatus})`,
      item: inv,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function deleteMedicine(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const inv = await Inventory.findById(id);
    if (!inv) {
      res.status(404).json({ success: false, message: 'Medicine inventory record not found' });
      return;
    }

    // Role and ownership verification
    if (req.user?.role !== 'ADMIN') {
      const pharmacy = await Pharmacy.findById(inv.pharmacyId);
      if (pharmacy?.ownerId && pharmacy.ownerId.toString() !== req.user?.id) {
        res.status(403).json({ success: false, message: 'Forbidden. You do not own this pharmacy inventory.' });
        return;
      }
    }

    const medName = inv.medicineName;
    const pharmacyId = inv.pharmacyId.toString();

    // Preserve historical orders: remove item from live inventory
    await Inventory.findByIdAndDelete(id);

    // Broadcast deletion / unavailable event so patient search refreshes immediately
    realtimeService.broadcast('INVENTORY_UPDATED', {
      pharmacyId,
      medicineName: medName,
      newQuantity: 0,
      newStatus: 'UNAVAILABLE',
      deleted: true,
      timestamp: new Date().toISOString(),
    });

    await AuditLog.create({
      action: 'INVENTORY_DELETE_ITEM',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'PHARMACY',
      actorName: req.user?.name || 'Pharmacist',
      targetId: id,
      targetType: 'Inventory',
      metadata: { medicineName: medName, pharmacyId },
      ipAddress: req.ip,
    }).catch(() => {});

    res.status(200).json({
      success: true,
      message: `Removed ${medName} from active pharmacy inventory. Historical records preserved.`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getMyPharmacyOrders(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    let pharmacy = await Pharmacy.findOne({ ownerId: userId });
    if (!pharmacy && req.user?.role === 'ADMIN') {
      const allOrders = await Order.find().sort({ createdAt: -1 }).limit(100);
      res.status(200).json({ success: true, orders: allOrders });
      return;
    }
    if (!pharmacy) {
      pharmacy = await Pharmacy.findOne();
    }
    if (!pharmacy) {
      res.status(200).json({ success: true, orders: [] });
      return;
    }

    const orders = await Order.find({ pharmacyId: pharmacy._id }).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, orders, pharmacyName: pharmacy.name });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updatePharmacyInventory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { medicineName, quantity, stockStatus, price } = req.body;

    if (!medicineName || typeof quantity !== 'number') {
      res.status(400).json({ success: false, message: 'medicineName and quantity (number) are required.' });
      return;
    }

    let pharmacy = await Pharmacy.findById(id);
    if (!pharmacy) {
      pharmacy = await Pharmacy.findOne({ ownerId: id });
    }
    const pharmacyId = pharmacy ? pharmacy._id : id;

    let inv = await Inventory.findOne({
      pharmacyId,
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
        pharmacyId,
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

    realtimeService.broadcast('INVENTORY_UPDATED', {
      pharmacyId: pharmacyId.toString(),
      medicineName: inv.medicineName,
      newQuantity: inv.quantity,
      newStatus: inv.stockStatus,
      price: inv.price,
      timestamp: new Date().toISOString(),
    });

    res.status(200).json({
      success: true,
      message: `Updated inventory for ${medicineName}. Current stock: ${inv.quantity} (${inv.stockStatus})`,
      inventoryItem: inv,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
