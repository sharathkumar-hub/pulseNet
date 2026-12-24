import { Request, Response } from 'express';
import { Hospital } from '../models/Hospital.js';
import { BloodBank } from '../models/BloodBank.js';
import { Pharmacy } from '../models/Pharmacy.js';
import { Inventory } from '../models/Inventory.js';
import { Donor } from '../models/Donor.js';
import { EmergencyRequest } from '../models/EmergencyRequest.js';
import { 
  isValidCoordinates, 
  calculateHaversineDistanceKm, 
  formatDistanceKm, 
  calculateBearing 
} from '../services/geospatialService.js';
import { fetchNearbyOsmAmenities } from '../services/osmService.js';
import { realtimeService } from '../services/realtimeService.js';
import { createNotification } from './notificationController.js';

export async function getNearbyResources(req: Request, res: Response): Promise<void> {
  try {
    const lat = parseFloat(req.query.latitude as string);
    const lng = parseFloat(req.query.longitude as string);
    const radiusKm = Math.max(0.5, Math.min(50, parseFloat((req.query.radius as string) || '5')));
    const mode = (req.query.type as string) || 'ALL'; // 'ALL' | 'hospital' | 'blood_bank' | 'pharmacy' | 'donor' | 'MEDICINE' | 'BLOOD'
    const bloodGroup = (req.query.bloodGroup as string) || '';
    const medicineQuery = (req.query.medicine as string) || '';

    if (!isValidCoordinates(lat, lng)) {
      res.status(400).json({
        success: false,
        message: 'Invalid latitude or longitude coordinates provided.',
      });
      return;
    }

    const items: any[] = [];

    // Normalize mode filter
    const includeHospitals = mode === 'ALL' || mode === 'hospital';
    const includeBloodBanks = mode === 'ALL' || mode === 'blood_bank' || mode === 'BLOOD';
    const includePharmacies = mode === 'ALL' || mode === 'pharmacy' || mode === 'MEDICINE';
    const includeDonors = mode === 'ALL' || mode === 'donor' || mode === 'BLOOD';

    // =========================================================================
    // 1. Query Registered MongoDB Facilities (Preserve existing database data)
    // =========================================================================

    // 1A. Registered Hospitals from MongoDB Atlas
    if (includeHospitals) {
      const allHospitals = await Hospital.find({}).lean();
      for (const h of allHospitals) {
        const hLng = h.location?.coordinates?.[0];
        const hLat = h.location?.coordinates?.[1];
        if (typeof hLat !== 'number' || typeof hLng !== 'number') continue;

        const distanceKm = calculateHaversineDistanceKm(lat, lng, hLat, hLng);
        if (distanceKm <= radiusKm) {
          items.push({
            id: `db-hosp-${h._id}`,
            resourceType: 'hospital' as const,
            name: h.name,
            distanceKm,
            distanceMeters: Math.round(distanceKm * 1000),
            distanceFormatted: formatDistanceKm(distanceKm),
            bearing: Math.round(calculateBearing(lat, lng, hLat, hLng)),
            lat: hLat,
            lng: hLng,
            locality: h.address,
            address: h.address,
            phone: h.phone || '',
            hasPhone: Boolean(h.phone),
            statusBadge: h.type || '24x7 Emergency Care',
            statusType: h.icuBedsAvailable && h.icuBedsAvailable > 0 ? 'urgent' : 'warning',
            secondaryInfo: h.icuBedsAvailable
              ? `${h.icuBedsAvailable} ICU Beds Confirmed · Registered Partner`
              : 'Registered Hospital Partner · 24/7 Trauma Desk',
            freshnessText: 'PulseNet Partner Facility',
            verified: true,
            directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${hLat},${hLng}`,
          });
        }
      }
    }

    // 1B. Registered Blood Banks from MongoDB Atlas
    if (includeBloodBanks) {
      const allBloodBanks = await BloodBank.find({}).lean();
      for (const bb of allBloodBanks) {
        const bbLng = bb.location?.coordinates?.[0];
        const bbLat = bb.location?.coordinates?.[1];
        if (typeof bbLat !== 'number' || typeof bbLng !== 'number') continue;

        const distanceKm = calculateHaversineDistanceKm(lat, lng, bbLat, bbLng);
        if (distanceKm <= radiusKm) {
          const isMatchingGroup =
            !bloodGroup || bloodGroup === 'ALL'
              ? true
              : bb.bloodInventory?.some((i: any) => i.bloodGroup === bloodGroup && i.units > 0);

          if (isMatchingGroup) {
            const totalUnits = bb.bloodInventory?.reduce((acc: number, curr: any) => acc + curr.units, 0) || 0;
            const groupBadge =
              bloodGroup && bloodGroup !== 'ALL'
                ? `${bloodGroup} In Stock`
                : `${totalUnits} Units Stocked`;

            items.push({
              id: `db-bb-${bb._id}`,
              resourceType: 'blood_bank' as const,
              name: bb.name,
              distanceKm,
              distanceMeters: Math.round(distanceKm * 1000),
              distanceFormatted: formatDistanceKm(distanceKm),
              bearing: Math.round(calculateBearing(lat, lng, bbLat, bbLng)),
              lat: bbLat,
              lng: bbLng,
              locality: bb.address,
              address: bb.address,
              phone: bb.phone || '',
              hasPhone: Boolean(bb.phone),
              statusBadge: groupBadge,
              statusType: 'urgent',
              secondaryInfo: `Licensed Blood Centre · ${bb.operatingHours} · Component Storage`,
              freshnessText: 'PulseNet Partner Facility',
              verified: true,
              directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${bbLat},${bbLng}`,
            });
          }
        }
      }
    }

    // 1C. Registered Pharmacies from MongoDB Atlas
    if (includePharmacies) {
      const allPharmacies = await Pharmacy.find({}).lean();
      const allInventories = await Inventory.find({}).lean();

      for (const p of allPharmacies) {
        const pLng = p.location?.coordinates?.[0];
        const pLat = p.location?.coordinates?.[1];
        if (typeof pLat !== 'number' || typeof pLng !== 'number') continue;

        const distanceKm = calculateHaversineDistanceKm(lat, lng, pLat, pLng);
        if (distanceKm <= radiusKm) {
          const pharmInvs = allInventories.filter((inv) => inv.pharmacyId?.toString() === p._id.toString());
          const matchingMeds = medicineQuery
            ? pharmInvs.filter(
                (m) =>
                  m.medicineName.toLowerCase().includes(medicineQuery.toLowerCase()) ||
                  m.genericName.toLowerCase().includes(medicineQuery.toLowerCase())
              )
            : pharmInvs;

          if (!medicineQuery || matchingMeds.length > 0) {
            const inStock = pharmInvs.filter((i) => i.quantity > 0).length;
            items.push({
              id: `db-pharm-${p._id}`,
              resourceType: 'pharmacy' as const,
              name: p.name,
              distanceKm,
              distanceMeters: Math.round(distanceKm * 1000),
              distanceFormatted: formatDistanceKm(distanceKm),
              bearing: Math.round(calculateBearing(lat, lng, pLat, pLng)),
              lat: pLat,
              lng: pLng,
              locality: p.address,
              address: p.address,
              phone: p.phone || '',
              hasPhone: Boolean(p.phone),
              statusBadge: inStock > 0 ? `${inStock} Items Stocked` : 'Open Now',
              statusType: 'success',
              secondaryInfo: `Registered Pharmacy · ${p.operatingHours} · Prescription Verified`,
              freshnessText: 'PulseNet Partner Facility',
              verified: true,
              directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${pLat},${pLng}`,
            });
          }
        }
      }
    }

    // 1D. Verified Voluntary Donors from MongoDB Atlas (Privacy Protected)
    if (includeDonors) {
      const donorFilter: any = { 
        isAvailable: true,
        eligibilityStatus: 'ELIGIBLE',
      };
      if (bloodGroup && bloodGroup !== 'ALL') {
        donorFilter.bloodGroup = bloodGroup;
      }
      const allDonors = await Donor.find(donorFilter).lean();

      for (const d of allDonors) {
        const dLng = d.location?.coordinates?.[0];
        const dLat = d.location?.coordinates?.[1];
        if (typeof dLat !== 'number' || typeof dLng !== 'number') continue;

        const distanceKm = calculateHaversineDistanceKm(lat, lng, dLat, dLng);
        if (distanceKm <= radiusKm) {
          items.push({
            id: `db-donor-${d._id}`,
            resourceType: 'donor' as const,
            name: `${d.donorCode} (${d.bloodGroup} Voluntary Donor)`,
            distanceKm,
            distanceMeters: Math.round(distanceKm * 1000),
            distanceFormatted: formatDistanceKm(distanceKm),
            bearing: Math.round(calculateBearing(lat, lng, dLat, dLng)),
            lat: dLat,
            lng: dLng,
            locality: d.serviceArea || 'Privacy Protected Zone',
            address: `Privacy Protected Regional Zone · ${d.serviceArea || 'Local District'}`,
            phone: d.contactNumber || '',
            hasPhone: Boolean(d.contactNumber),
            statusBadge: `${d.bloodGroup} Available`,
            statusType: 'urgent',
            secondaryInfo: `Consenting Donor · ${d.responseRate || '100%'} · ${d.totalDonations || 0} donations`,
            freshnessText: 'Active Voluntary Donor',
            verified: d.isVerified,
            directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${dLat},${dLng}`,
          });
        }
      }
    }

    // =========================================================================
    // 2. Query Real OpenStreetMap Facilities (Hospitals, Pharmacies, Blood Banks)
    // =========================================================================
    const osmTypeParam =
      mode === 'hospital' || mode === 'blood_bank' || mode === 'pharmacy' || mode === 'donor'
        ? mode
        : 'ALL';

    const osmItems = await fetchNearbyOsmAmenities(lat, lng, radiusKm, osmTypeParam as any);

    // Merge OSM items, deduplicating against registered database facilities
    for (const osmItem of osmItems) {
      const isDuplicate = items.some(
        (existing) =>
          existing.resourceType === osmItem.resourceType &&
          calculateHaversineDistanceKm(existing.lat, existing.lng, osmItem.lat, osmItem.lng) < 0.2
      );
      if (!isDuplicate) {
        items.push({
          ...osmItem,
          distanceMeters: Math.round(osmItem.distanceKm * 1000),
        });
      }
    }

    // Strictly filter to radius
    const finalFilteredItems = items.filter((i) => i.distanceKm <= radiusKm);

    // Sort strictly by distance (closest first)
    finalFilteredItems.sort((a, b) => a.distanceKm - b.distanceKm);

    const hospitalsCount = finalFilteredItems.filter((i) => i.resourceType === 'hospital').length;
    const bloodBanksCount = finalFilteredItems.filter((i) => i.resourceType === 'blood_bank').length;
    const pharmaciesCount = finalFilteredItems.filter((i) => i.resourceType === 'pharmacy').length;
    const donorsCount = finalFilteredItems.filter((i) => i.resourceType === 'donor').length;

    const closestHelpFormatted =
      finalFilteredItems.length > 0 ? finalFilteredItems[0].distanceFormatted : '0 m';

    res.status(200).json({
      success: true,
      userCoordinates: { latitude: lat, longitude: lng },
      radiusKm,
      summary: {
        totalNearby: finalFilteredItems.length,
        hospitalsCount,
        bloodBanksCount,
        pharmaciesCount,
        donorsCount,
        closestHelpDistanceKm: finalFilteredItems[0]?.distanceKm || 0,
        closestHelpFormatted,
      },
      items: finalFilteredItems,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: `Failed to query nearby resources: ${err.message}`,
    });
  }
}

export async function createEmergencyRequest(req: Request, res: Response): Promise<void> {
  try {
    const {
      type,
      patientName,
      hospitalName,
      bloodGroup,
      unitsNeeded,
      medicineName,
      urgency,
      contactPhone,
      latitude,
      longitude,
      locationName,
    } = req.body;

    if (!patientName || !hospitalName || !contactPhone) {
      res.status(400).json({ success: false, message: 'Patient name, hospital name, and contact phone are required.' });
      return;
    }

    const lat = typeof latitude === 'number' ? latitude : 12.9716;
    const lng = typeof longitude === 'number' ? longitude : 77.5946;

    // Find immediate nearby facilities to match
    const hospitals = await Hospital.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distanceMeters',
          maxDistance: 10000,
          spherical: true,
        },
      },
      { $limit: 3 },
    ]);

    const matchedResources = hospitals.map((h) => ({
      resourceId: h._id.toString(),
      resourceType: 'hospital' as const,
      name: h.name,
      distanceMeters: Math.round(h.distanceMeters),
      phone: h.phone,
    }));

    const newRequest = new EmergencyRequest({
      userId: req.user?.id,
      type: type || 'GENERAL',
      patientName,
      hospitalName,
      bloodGroup,
      unitsNeeded: unitsNeeded || 1,
      medicineName,
      urgency: urgency || 'CRITICAL',
      contactPhone,
      location: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      locationName: locationName || 'Current Location',
      status: 'SEARCHING',
      matchedCount: matchedResources.length,
      matchedResources,
    });

    await newRequest.save();

    // Broadcast SSE realtime event
    realtimeService.broadcast('EMERGENCY_REQUEST_CREATED', {
      id: newRequest._id.toString(),
      type: newRequest.type,
      patientName: newRequest.patientName,
      hospitalName: newRequest.hospitalName,
      bloodGroup: newRequest.bloodGroup,
      unitsNeeded: newRequest.unitsNeeded,
      medicineName: newRequest.medicineName,
      urgency: newRequest.urgency,
      contactPhone: newRequest.contactPhone,
      locationName: newRequest.locationName,
      status: newRequest.status,
      createdAt: newRequest.createdAt.toISOString(),
      matchedCount: newRequest.matchedCount,
    });

    // Notify hospitals & emergency responders
    createNotification({
      targetRole: 'HOSPITAL',
      title: `Critical Emergency: ${newRequest.patientName}`,
      message: `${newRequest.urgency} ${newRequest.type} emergency at ${newRequest.hospitalName}. Contact: ${newRequest.contactPhone}`,
      type: 'EMERGENCY',
    }).catch(() => {});

    if (newRequest.type === 'BLOOD' && newRequest.bloodGroup) {
      createNotification({
        targetRole: 'BLOOD_BANK',
        title: `Emergency Blood Request: ${newRequest.bloodGroup}`,
        message: `${newRequest.unitsNeeded || 1} units of ${newRequest.bloodGroup} urgently needed at ${newRequest.hospitalName}.`,
        type: 'BLOOD',
      }).catch(() => {});

      createNotification({
        targetRole: 'DONOR',
        title: `Urgent Blood Alert: ${newRequest.bloodGroup}`,
        message: `Patient ${newRequest.patientName} at ${newRequest.hospitalName} urgently requires ${newRequest.bloodGroup} blood.`,
        type: 'BLOOD',
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: 'Emergency request broadcasted and persisted to database.',
      request: newRequest,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Emergency request failed: ${err.message}` });
  }
}

export async function updateEmergencyStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const request = await EmergencyRequest.findById(id);
    if (!request) {
      res.status(404).json({ success: false, message: 'Emergency request not found' });
      return;
    }

    request.status = status;
    await request.save();

    realtimeService.broadcast('EMERGENCY_STATUS_UPDATED', {
      requestId: request._id.toString(),
      status: request.status,
      note,
      timestamp: new Date().toISOString(),
    });

    if (request.userId) {
      createNotification({
        userId: request.userId,
        targetRole: 'PATIENT',
        title: `SOS Request Status: ${status}`,
        message: note || `Your emergency request at ${request.hospitalName} status is now ${status}.`,
        type: 'EMERGENCY',
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      message: `Emergency request status updated to ${status}.`,
      request,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getMyEmergencyRequests(req: Request, res: Response): Promise<void> {
  try {
    const filter = req.user ? { userId: req.user.id } : {};
    const requests = await EmergencyRequest.find(filter).sort({ createdAt: -1 }).limit(20);
    res.status(200).json({ success: true, requests });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
