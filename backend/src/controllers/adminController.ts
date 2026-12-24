import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { Pharmacy } from '../models/Pharmacy.js';
import { Hospital } from '../models/Hospital.js';
import { BloodBank } from '../models/BloodBank.js';
import { Donor } from '../models/Donor.js';
import { Order } from '../models/Order.js';
import { BloodOrder } from '../models/BloodOrder.js';
import { EmergencyRequest } from '../models/EmergencyRequest.js';
import { Inventory } from '../models/Inventory.js';
import { AuditLog } from '../models/AuditLog.js';
import { createNotification } from './notificationController.js';

export async function getAdminOverview(req: Request, res: Response): Promise<void> {
  try {
    const [
      totalUsers,
      totalPharmacies,
      totalHospitals,
      totalBloodBanks,
      totalDonors,
      totalOrders,
      totalBloodOrders,
      totalEmergencies,
      activeEmergencies,
      totalMedicinesStock,
    ] = await Promise.all([
      User.countDocuments(),
      Pharmacy.countDocuments(),
      Hospital.countDocuments(),
      BloodBank.countDocuments(),
      Donor.countDocuments({ isAvailable: true }),
      Order.countDocuments(),
      BloodOrder.countDocuments(),
      EmergencyRequest.countDocuments(),
      EmergencyRequest.countDocuments({ status: { $in: ['SEARCHING', 'MATCHING'] } }),
      Inventory.countDocuments(),
    ]);

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      overview: {
        totalUsers,
        totalPharmacies,
        totalHospitals,
        totalBloodBanks,
        activeDonors: totalDonors,
        totalOrders,
        totalBloodOrders,
        totalEmergencies,
        activeEmergencies,
        totalMedicinesStock,
        usersByRole: usersByRole.reduce((acc: any, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getAdminUsers(req: Request, res: Response): Promise<void> {
  try {
    const { role, query } = req.query;
    const filter: any = {};

    if (role && role !== 'ALL') {
      filter.role = role;
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } },
        { organizationName: { $regex: query, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).limit(100);

    res.status(200).json({
      success: true,
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone,
        locality: u.locality,
        bloodGroup: u.bloodGroup,
        organizationName: u.organizationName,
        licenseNo: u.licenseNo,
        isVerified: u.isVerified,
        authProvider: u.authProvider,
        createdAt: u.createdAt,
      })),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateUserRoleOrStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { role, isVerified } = req.body;

    const user = await User.findById(id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const previousRole = user.role;
    if (role) {
      const validRoles = ['PATIENT', 'DONOR', 'PHARMACY', 'HOSPITAL', 'BLOOD_BANK', 'ADMIN'];
      if (!validRoles.includes(role)) {
        res.status(400).json({ success: false, message: 'Invalid role specified.' });
        return;
      }
      user.role = role;
    }

    if (typeof isVerified === 'boolean') {
      user.isVerified = isVerified;
    }

    await user.save();

    await AuditLog.create({
      action: 'ADMIN_USER_ROLE_UPDATE',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'ADMIN',
      actorName: req.user?.name || 'Administrator',
      targetId: user._id.toString(),
      targetType: 'User',
      previousState: { role: previousRole },
      newState: { role: user.role, isVerified: user.isVerified },
    });

    createNotification({
      userId: user._id,
      title: 'Profile Role & Verification Updated',
      message: `Your PulseNet account role has been updated to ${user.role}. Verified: ${user.isVerified ? 'Yes' : 'No'}.`,
      type: 'SYSTEM',
    }).catch(() => {});

    res.status(200).json({
      success: true,
      message: `User ${user.email} updated successfully.`,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getAdminFacilities(req: Request, res: Response): Promise<void> {
  try {
    const [pharmacies, hospitals, bloodBanks] = await Promise.all([
      Pharmacy.find().sort({ name: 1 }),
      Hospital.find().sort({ name: 1 }),
      BloodBank.find().sort({ name: 1 }),
    ]);

    res.status(200).json({
      success: true,
      facilities: {
        pharmacies: pharmacies.map((p) => ({
          id: p._id.toString(),
          name: p.name,
          address: p.address,
          phone: p.phone,
          isVerified: p.isVerified,
          isOpen: p.isOpen,
          ownerId: p.ownerId?.toString(),
        })),
        hospitals: hospitals.map((h) => ({
          id: h._id.toString(),
          name: h.name,
          type: h.type,
          address: h.address,
          phone: h.phone,
          isVerified: h.isVerified,
          emergencyAvailable: h.emergencyAvailable,
          icuBedsAvailable: h.icuBedsAvailable,
          ownerId: h.ownerId?.toString(),
        })),
        bloodBanks: bloodBanks.map((b) => ({
          id: b._id.toString(),
          name: b.name,
          address: b.address,
          phone: b.phone,
          isVerified: b.isVerified,
          units: b.bloodInventory?.reduce((acc, curr) => acc + curr.units, 0) || 0,
          ownerId: b.ownerId?.toString(),
        })),
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function toggleFacilityVerification(req: Request, res: Response): Promise<void> {
  try {
    const { type, id } = req.params;
    let facility: any = null;

    if (type === 'pharmacy') {
      facility = await Pharmacy.findById(id);
    } else if (type === 'hospital') {
      facility = await Hospital.findById(id);
    } else if (type === 'blood-bank') {
      facility = await BloodBank.findById(id);
    } else {
      res.status(400).json({ success: false, message: 'Invalid facility type.' });
      return;
    }

    if (!facility) {
      res.status(404).json({ success: false, message: 'Facility not found' });
      return;
    }

    facility.isVerified = !facility.isVerified;
    await facility.save();

    await AuditLog.create({
      action: 'ADMIN_FACILITY_VERIFICATION_TOGGLE',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'ADMIN',
      actorName: req.user?.name || 'Administrator',
      targetId: facility._id.toString(),
      targetType: type,
      newState: { isVerified: facility.isVerified },
    });

    res.status(200).json({
      success: true,
      message: `${facility.name} verification status set to ${facility.isVerified ? 'VERIFIED' : 'UNVERIFIED'}.`,
      isVerified: facility.isVerified,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getAdminAuditLogs(req: Request, res: Response): Promise<void> {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, logs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

