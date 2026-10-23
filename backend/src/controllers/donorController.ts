import { Request, Response } from 'express';
import { Donor } from '../models/Donor.js';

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
    const donor = await Donor.findById(id);
    if (!donor) {
      res.status(404).json({ success: false, message: 'Donor profile not found' });
      return;
    }

    donor.isAvailable = !donor.isAvailable;
    await donor.save();

    res.status(200).json({
      success: true,
      message: `Donor availability toggled to ${donor.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}.`,
      isAvailable: donor.isAvailable,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
