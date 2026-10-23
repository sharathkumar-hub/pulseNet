import { Request, Response } from 'express';
import { Hospital } from '../models/Hospital.js';

export async function getHospitals(req: Request, res: Response): Promise<void> {
  try {
    const rawHospitals = await Hospital.find().sort({ emergencyAvailable: -1, name: 1 });
    const hospitals = rawHospitals.map((h) => ({
      id: h._id.toString(),
      name: h.name,
      type: 'hospital' as const,
      address: h.address,
      locality: h.address,
      phone: h.phone,
      emergencyLine: h.phone,
      rating: 4.8,
      emergencyAvailable: h.emergencyAvailable,
      traumaCenter: h.type === 'Trauma & Emergency' || h.services.some((s) => s.toLowerCase().includes('trauma')),
      openStatus: h.emergencyAvailable ? ('OPEN_24_7' as const) : ('EMERGENCY_ONLY' as const),
      icuBedsAvailable: h.icuBedsAvailable,
      operatingHours: h.operatingHours,
      lat: h.location?.coordinates?.[1] || 12.9650,
      lng: h.location?.coordinates?.[0] || 77.5850,
      verified: h.isVerified,
      specialties: h.services,
      distanceKm: 0,
      updatedMinutesAgo: 2,
    }));
    res.status(200).json({ success: true, hospitals });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getHospitalById(req: Request, res: Response): Promise<void> {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      res.status(404).json({ success: false, message: 'Hospital not found' });
      return;
    }
    res.status(200).json({ success: true, hospital });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
