import { 
  Hospital, 
  BloodBankFacility, 
  Pharmacy, 
  Medicine, 
  BloodDonor, 
  EmergencyResourceItem, 
  BloodGroup 
} from '../types';
import { 
  calculateHaversineDistanceKm, 
  formatDistance, 
  calculateRelativeCoordinates, 
  getDirectionsUrl 
} from './distanceService';

export interface EmergencyQueryOptions {
  userLat: number;
  userLng: number;
  radiusKm: number;
  mode: 'ALL' | 'MEDICINE' | 'BLOOD';
  selectedBloodGroup?: BloodGroup | 'ALL';
  medicineQuery?: string;
}

export interface EmergencyScanResult {
  summary: {
    totalNearby: number;
    hospitalsCount: number;
    bloodBanksCount: number;
    pharmaciesCount: number;
    donorsCount: number;
    closestHelpDistanceKm: number;
    closestHelpFormatted: string;
  };
  items: EmergencyResourceItem[];
}

/**
 * Scans, distance-calculates, and ranks all nearby emergency resources relative to user's real GPS position.
 */
export function scanNearbyEmergencyResources(
  hospitals: Hospital[],
  bloodBanks: BloodBankFacility[],
  pharmacies: Pharmacy[],
  medicines: Medicine[],
  donors: BloodDonor[],
  options: EmergencyQueryOptions
): EmergencyScanResult {
  const { userLat, userLng, radiusKm, mode, selectedBloodGroup, medicineQuery } = options;
  const items: EmergencyResourceItem[] = [];

  // 1. Process Hospitals
  hospitals.forEach((hosp) => {
    const distanceKm = calculateHaversineDistanceKm(userLat, userLng, hosp.lat, hosp.lng);
    if (distanceKm <= radiusKm) {
      const coords = calculateRelativeCoordinates(userLat, userLng, hosp.lat, hosp.lng, radiusKm);
      items.push({
        id: hosp.id,
        name: hosp.name,
        resourceType: 'hospital',
        lat: hosp.lat,
        lng: hosp.lng,
        distanceKm,
        distanceFormatted: formatDistance(distanceKm),
        locality: hosp.locality,
        address: hosp.address,
        phone: hosp.emergencyLine || hosp.phone,
        statusBadge: hosp.traumaCenter ? 'Level-1 Trauma & ICU' : '24x7 Emergency Care',
        statusType: 'urgent',
        secondaryInfo: hosp.icuBedsAvailable ? `${hosp.icuBedsAvailable} ICU Beds Available` : 'Ambulance on Standby',
        freshnessText: `Updated ${hosp.updatedMinutesAgo}m ago`,
        directionsUrl: getDirectionsUrl(hosp.lat, hosp.lng),
        verified: hosp.verified,
        relativeX: coords.x,
        relativeY: coords.y,
      });
    }
  });

  // 2. Process Blood Banks (Relevant for ALL or BLOOD mode)
  if (mode === 'ALL' || mode === 'BLOOD') {
    bloodBanks.forEach((bb) => {
      const distanceKm = calculateHaversineDistanceKm(userLat, userLng, bb.lat, bb.lng);
      if (distanceKm <= radiusKm) {
        const isMatchingGroup =
          !selectedBloodGroup || selectedBloodGroup === 'ALL'
            ? true
            : bb.availableBloodGroups.includes(selectedBloodGroup);

        if (isMatchingGroup) {
          const coords = calculateRelativeCoordinates(userLat, userLng, bb.lat, bb.lng, radiusKm);
          const groupsBadge =
            selectedBloodGroup && selectedBloodGroup !== 'ALL'
              ? `${selectedBloodGroup} In Stock`
              : `${bb.availableBloodGroups.length} Groups Stocked`;

          items.push({
            id: bb.id,
            name: bb.name,
            resourceType: 'blood_bank',
            lat: bb.lat,
            lng: bb.lng,
            distanceKm,
            distanceFormatted: formatDistance(distanceKm),
            locality: bb.locality,
            address: bb.address,
            phone: bb.emergencyLine || bb.phone,
            statusBadge: groupsBadge,
            statusType: 'success',
            secondaryInfo: bb.unitsAvailable ? `${bb.unitsAvailable} Emergency Units Sealed` : 'Component Storage Active',
            freshnessText: bb.lastUpdated || `Updated ${bb.updatedMinutesAgo}m ago`,
            directionsUrl: getDirectionsUrl(bb.lat, bb.lng),
            matchedAttribute: selectedBloodGroup && selectedBloodGroup !== 'ALL' ? selectedBloodGroup : undefined,
            verified: bb.verified,
            relativeX: coords.x,
            relativeY: coords.y,
          });
        }
      }
    });
  }

  // 3. Process Pharmacies (Relevant for ALL or MEDICINE mode)
  if (mode === 'ALL' || mode === 'MEDICINE') {
    pharmacies.forEach((pharm) => {
      const distanceKm = calculateHaversineDistanceKm(userLat, userLng, pharm.lat, pharm.lng);
      if (distanceKm <= radiusKm) {
        // Check if there are medicines matched
        const matchedMeds = medicines.filter(
          (m) =>
            m.pharmacyId === pharm.id &&
            (!medicineQuery ||
              m.name.toLowerCase().includes(medicineQuery.toLowerCase()) ||
              m.genericName.toLowerCase().includes(medicineQuery.toLowerCase()) ||
              m.category.toLowerCase().includes(medicineQuery.toLowerCase()))
        );

        if (matchedMeds.length > 0 || !medicineQuery) {
          const coords = calculateRelativeCoordinates(userLat, userLng, pharm.lat, pharm.lng, radiusKm);
          const topMed = matchedMeds[0];

          items.push({
            id: pharm.id,
            name: pharm.name,
            resourceType: 'pharmacy',
            lat: pharm.lat,
            lng: pharm.lng,
            distanceKm,
            distanceFormatted: formatDistance(distanceKm),
            locality: pharm.locality,
            address: pharm.address,
            phone: pharm.emergencyLine || pharm.phone,
            statusBadge: topMed ? `${topMed.name} (${topMed.stockStatus})` : 'Medicine Stock Verified',
            statusType: topMed?.stockStatus === 'URGENT' ? 'urgent' : topMed?.stockStatus === 'LIMITED' ? 'warning' : 'success',
            secondaryInfo: pharm.openNow ? 'Open Now (24x7 Emergency)' : pharm.operatingHours,
            freshnessText: `Updated ${pharm.updatedMinutesAgo}m ago`,
            directionsUrl: getDirectionsUrl(pharm.lat, pharm.lng),
            verified: pharm.verified,
            relativeX: coords.x,
            relativeY: coords.y,
          });
        }
      }
    });
  }

  // 4. Process Donors (Relevant for ALL or BLOOD mode)
  if (mode === 'ALL' || mode === 'BLOOD') {
    donors.forEach((donor) => {
      // For privacy, donor coordinates represent general verified locality center
      const distanceKm = calculateHaversineDistanceKm(userLat, userLng, donor.lat, donor.lng);
      if (distanceKm <= radiusKm && donor.isAvailable) {
        const isMatchingGroup =
          !selectedBloodGroup || selectedBloodGroup === 'ALL'
            ? true
            : donor.bloodGroup === selectedBloodGroup;

        if (isMatchingGroup) {
          const coords = calculateRelativeCoordinates(userLat, userLng, donor.lat, donor.lng, radiusKm);
          items.push({
            id: donor.id,
            name: `${donor.donorCode} (${donor.bloodGroup} Voluntary Donor)`,
            resourceType: 'donor',
            lat: donor.lat,
            lng: donor.lng,
            distanceKm,
            distanceFormatted: formatDistance(distanceKm),
            locality: donor.locality,
            address: `Privacy Protected Area • ${donor.locality}`,
            phone: donor.contactNumber,
            statusBadge: `${donor.bloodGroup} Donor Available`,
            statusType: 'success',
            secondaryInfo: `${donor.totalDonations} Past Donations • ${donor.responseRate}`,
            freshnessText: donor.lastActiveText,
            directionsUrl: getDirectionsUrl(donor.lat, donor.lng),
            matchedAttribute: donor.bloodGroup,
            verified: donor.isVerified,
            relativeX: coords.x,
            relativeY: coords.y,
          });
        }
      }
    });
  }

  // Sort resources by:
  // 1. Distance (closest first)
  // 2. Mode-specific priority bonus
  items.sort((a, b) => {
    let scoreA = a.distanceKm;
    let scoreB = b.distanceKm;

    if (mode === 'BLOOD') {
      if (a.resourceType === 'blood_bank') scoreA -= 0.5;
      if (b.resourceType === 'blood_bank') scoreB -= 0.5;
    } else if (mode === 'MEDICINE') {
      if (a.resourceType === 'pharmacy') scoreA -= 0.5;
      if (b.resourceType === 'pharmacy') scoreB -= 0.5;
    } else {
      if (a.resourceType === 'hospital') scoreA -= 0.3;
      if (b.resourceType === 'hospital') scoreB -= 0.3;
    }

    return scoreA - scoreB;
  });

  const hospitalsCount = items.filter((i) => i.resourceType === 'hospital').length;
  const bloodBanksCount = items.filter((i) => i.resourceType === 'blood_bank').length;
  const pharmaciesCount = items.filter((i) => i.resourceType === 'pharmacy').length;
  const donorsCount = items.filter((i) => i.resourceType === 'donor').length;

  const closestHelpDistanceKm = items.length > 0 ? items[0].distanceKm : 0;
  const closestHelpFormatted = items.length > 0 ? items[0].distanceFormatted : '0 m';

  return {
    summary: {
      totalNearby: items.length,
      hospitalsCount,
      bloodBanksCount,
      pharmaciesCount,
      donorsCount,
      closestHelpDistanceKm,
      closestHelpFormatted,
    },
    items,
  };
}
