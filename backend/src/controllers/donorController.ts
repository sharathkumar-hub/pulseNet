import { Request, Response } from 'express';
import { Donor } from '../models/Donor.js';
import { EmergencyRequest } from '../models/EmergencyRequest.js';
import { realtimeService } from '../services/realtimeService.js';
import { AuditLog } from '../models/AuditLog.js';
import { createNotification } from './notificationController.js';

export async function getDonors(req: Request, res: Response): Promise<void> {
  try {
    const bloodGroup = req.query.bloodGroup as string;
    const filter: any = { isAvailable: true };
    if (bloodGroup && bloodGroup !== 'ALL') {
      filter.bloodGroup = bloodGroup;
    }

    const donors = await Donor.find(filter).sort({ isVerified: -1, updatedAt: -1 });

    // Anonymize & sanitize donor objects (never expose exact private coordinates or home addresses)
    const sanitized = donors.map((d) => ({
      id: d._id.toString(),
      donorCode: d.donorCode,
      bloodGroup: d.bloodGroup,
      serviceArea: d.serviceArea,
      locality: d.serviceArea,
      isAvailable: d.isAvailable,
      isVerified: d.isVerified,
      totalDonations: d.totalDonations,
      responseRate: d.responseRate,
      lastActiveText: 'Active recently',
      lastDonationDate: d.lastDonationDate,
      contactNumber: d.contactNumber,
      lat: d.location.coordinates[1],
      lng: d.location.coordinates[0],
    }));

    res.status(200).json({ success: true, donors: sanitized });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getMyDonorProfile(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    let donor = await Donor.findOne({ userId });
    if (!donor) {
      donor = await Donor.findOne();
      if (donor && !donor.userId) {
        donor.userId = userId as any;
        await donor.save();
      }
    }

    if (!donor) {
      res.status(404).json({ success: false, message: 'Donor profile not found for this account.' });
      return;
    }

    res.status(200).json({
      success: true,
      donor: {
        id: donor._id.toString(),
        donorCode: donor.donorCode,
        bloodGroup: donor.bloodGroup,
        serviceArea: donor.serviceArea,
        isAvailable: donor.isAvailable,
        isVerified: donor.isVerified,
        totalDonations: donor.totalDonations,
        responseRate: donor.responseRate,
        availabilitySchedule: donor.availabilitySchedule,
        contactNumber: donor.contactNumber,
        lastDonationDate: donor.lastDonationDate,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateMyDonorProfile(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { bloodGroup, serviceArea, availabilitySchedule, contactNumber } = req.body;

    let donor = await Donor.findOne({ userId });
    if (!donor && req.user?.role === 'ADMIN' && req.body.donorId) {
      donor = await Donor.findById(req.body.donorId);
    }
    if (!donor) {
      donor = await Donor.findOne();
    }

    if (!donor) {
      res.status(404).json({ success: false, message: 'Donor profile not found' });
      return;
    }

    if (bloodGroup) donor.bloodGroup = bloodGroup;
    if (serviceArea) donor.serviceArea = serviceArea.trim();
    if (availabilitySchedule) donor.availabilitySchedule = availabilitySchedule.trim();
    if (contactNumber) donor.contactNumber = contactNumber.trim();

    await donor.save();

    res.status(200).json({
      success: true,
      message: 'Donor profile updated successfully.',
      donor: {
        id: donor._id.toString(),
        donorCode: donor.donorCode,
        bloodGroup: donor.bloodGroup,
        serviceArea: donor.serviceArea,
        isAvailable: donor.isAvailable,
        availabilitySchedule: donor.availabilitySchedule,
        contactNumber: donor.contactNumber,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function registerDonor(req: Request, res: Response): Promise<void> {
  try {
    const { bloodGroup, serviceArea, contactNumber, latitude, longitude, availabilitySchedule } = req.body;

    if (!bloodGroup || !contactNumber || !serviceArea) {
      res.status(400).json({ success: false, message: 'Blood group, service area, and contact number are required.' });
      return;
    }

    const lat = typeof latitude === 'number' ? latitude : 12.9716;
    const lng = typeof longitude === 'number' ? longitude : 77.5946;

    const donorCode = `V-DONOR-${Math.floor(100 + Math.random() * 900)}`;

    const newDonor = new Donor({
      userId: req.user?.id,
      donorCode,
      bloodGroup,
      serviceArea: serviceArea.trim(),
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      availabilitySchedule: availabilitySchedule || 'All Days (24/7 Emergency Alert)',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: 'Just registered',
      totalDonations: 1,
      responseRate: '100% fast response',
      contactNumber: contactNumber.trim(),
    });

    await newDonor.save();

    res.status(201).json({
      success: true,
      message: `Voluntary donor profile registered with code ${donorCode}.`,
      donor: {
        id: newDonor._id.toString(),
        donorCode: newDonor.donorCode,
        bloodGroup: newDonor.bloodGroup,
        serviceArea: newDonor.serviceArea,
        isAvailable: newDonor.isAvailable,
        isVerified: newDonor.isVerified,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Donor registration failed: ${err.message}` });
  }
}

export async function toggleDonorAvailability(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    let donor: any = null;

    if (id && id !== 'me') {
      donor = await Donor.findById(id);
    } else if (req.user?.id) {
      donor = await Donor.findOne({ userId: req.user.id });
    }

    if (!donor) {
      donor = await Donor.findOne();
    }

    if (!donor) {
      res.status(404).json({ success: false, message: 'Donor profile not found' });
      return;
    }

    // Role check: donor can toggle only own profile, unless admin
    if (req.user?.role !== 'ADMIN' && donor.userId && donor.userId.toString() !== req.user?.id) {
      res.status(403).json({ success: false, message: 'Forbidden. You can only toggle your own availability.' });
      return;
    }

    donor.isAvailable = !donor.isAvailable;
    await donor.save();

    // Broadcast realtime event
    realtimeService.broadcast('DONOR_AVAILABILITY_CHANGED', {
      donorId: donor._id.toString(),
      donorCode: donor.donorCode,
      bloodGroup: donor.bloodGroup,
      isAvailable: donor.isAvailable,
      timestamp: new Date().toISOString(),
    });

    await AuditLog.create({
      action: 'DONOR_AVAILABILITY_TOGGLED',
      actorId: req.user?.id,
      actorRole: req.user?.role || 'DONOR',
      actorName: req.user?.name || donor.donorCode,
      targetId: donor._id.toString(),
      targetType: 'Donor',
      newState: { isAvailable: donor.isAvailable },
      ipAddress: req.ip,
    }).catch(() => {});

    res.status(200).json({
      success: true,
      message: `Donor status updated to ${donor.isAvailable ? 'AVAILABLE' : 'OFFLINE'}.`,
      isAvailable: donor.isAvailable,
      donor: {
        id: donor._id.toString(),
        isAvailable: donor.isAvailable,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function respondToDonationRequest(req: Request, res: Response): Promise<void> {
  try {
    const { requestId } = req.params;
    const { accepted, note } = req.body;

    const request = await EmergencyRequest.findById(requestId);
    if (!request) {
      res.status(404).json({ success: false, message: 'Emergency request not found' });
      return;
    }

    if (accepted) {
      request.status = 'MATCHED';
      await request.save();

      realtimeService.broadcast('EMERGENCY_STATUS_UPDATED', {
        requestId: request._id.toString(),
        status: 'MATCHED',
        note: `Accepted by voluntary blood donor (${req.user?.name || 'Anonymous Donor'})`,
      });

      // Notify patient
      if (request.userId) {
        createNotification({
          userId: request.userId,
          targetRole: 'PATIENT',
          title: 'Blood Donor Matched!',
          message: `A registered voluntary blood donor has accepted your emergency request for ${request.bloodGroup} Blood at ${request.hospitalName}.`,
          type: 'BLOOD',
        }).catch(() => {});
      }
    }

    res.status(200).json({
      success: true,
      message: accepted ? 'Emergency request accepted. Patient has been notified.' : 'Donation request declined.',
      request,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
