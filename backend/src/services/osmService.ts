/**
 * OpenStreetMap (OSM) Service for Real Emergency Amenities Discovery
 * Uses official OpenStreetMap Nominatim API with radius bounding boxes
 * Strictly avoids fabricating phone numbers, ICU counts, or live stock
 */

import { calculateHaversineDistanceKm, formatDistanceKm, calculateBearing } from './geospatialService.js';

export interface OsmEmergencyItem {
  id: string;
  resourceType: 'hospital' | 'pharmacy' | 'blood_bank';
  name: string;
  lat: number;
  lng: number;
  distanceKm: number;
  distanceFormatted: string;
  bearing: number;
  locality: string;
  address: string;
  phone: string;
  hasPhone: boolean;
  statusBadge: string;
  statusType: 'urgent' | 'success' | 'warning' | 'info';
  secondaryInfo: string;
  freshnessText: string;
  verified: boolean;
  directionsUrl: string;
}

// In-memory TTL cache to optimize response times and respect OpenStreetMap usage policies
interface CacheEntry {
  timestamp: number;
  items: OsmEmergencyItem[];
}

const osmCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function fetchNearbyOsmAmenities(
  userLat: number,
  userLng: number,
  radiusKm: number,
  typeFilter: 'ALL' | 'hospital' | 'blood_bank' | 'pharmacy' | 'donor' = 'ALL'
): Promise<OsmEmergencyItem[]> {
  if (typeFilter === 'donor') {
    // Donors are voluntary individuals stored in MongoDB, not OSM commercial nodes
    return [];
  }

  // Round coordinates to ~1 km grid for efficient caching
  const cacheKey = `${(Math.round(userLat * 100) / 100).toFixed(2)}_${(Math.round(userLng * 100) / 100).toFixed(2)}_${radiusKm}_${typeFilter}`;
  const cached = osmCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.items;
  }

  // Calculate bounding box for Nominatim viewbox parameter
  const dLat = radiusKm / 111;
  const cosLat = Math.cos(userLat * (Math.PI / 180));
  const dLng = radiusKm / (111 * (cosLat === 0 ? 0.0001 : cosLat));

  const minLng = (userLng - dLng).toFixed(5);
  const maxLng = (userLng + dLng).toFixed(5);
  const minLat = (userLat - dLat).toFixed(5);
  const maxLat = (userLat + dLat).toFixed(5);

  const categoriesToFetch: Array<{
    queryParam: string;
    resourceType: 'hospital' | 'pharmacy' | 'blood_bank';
    label: string;
  }> = [];

  if (typeFilter === 'ALL' || typeFilter === 'hospital') {
    categoriesToFetch.push(
      { queryParam: 'amenity=hospital', resourceType: 'hospital', label: 'Hospital' },
      { queryParam: 'q=hospital', resourceType: 'hospital', label: 'Hospital' }
    );
  }
  if (typeFilter === 'ALL' || typeFilter === 'pharmacy') {
    categoriesToFetch.push(
      { queryParam: 'amenity=pharmacy', resourceType: 'pharmacy', label: 'Pharmacy' },
      { queryParam: 'q=medical+store', resourceType: 'pharmacy', label: 'Medical Store' },
      { queryParam: 'q=chemist', resourceType: 'pharmacy', label: 'Chemist' }
    );
  }
  if (typeFilter === 'ALL' || typeFilter === 'blood_bank') {
    categoriesToFetch.push(
      { queryParam: 'q=blood+bank', resourceType: 'blood_bank', label: 'Blood Bank' },
      { queryParam: 'healthcare=blood_bank', resourceType: 'blood_bank', label: 'Blood Bank' }
    );
  }

  const results: OsmEmergencyItem[] = [];

  for (const cat of categoriesToFetch) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?${cat.queryParam}&format=json&viewbox=${minLng},${maxLat},${maxLng},${minLat}&bounded=1&extratags=1&addressdetails=1&limit=20`;

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'PulseNetEmergencyHealthcare/1.0 (cse.capstone@pulsenet.health)',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(4500), // 4.5s max timeout to keep UI snappy
      });

      if (!response.ok) {
        continue;
      }

      const elements = (await response.json()) as any[];
      if (!Array.isArray(elements)) continue;

      for (const el of elements) {
        const itemLat = parseFloat(el.lat);
        const itemLng = parseFloat(el.lon);
        if (isNaN(itemLat) || isNaN(itemLng)) continue;

        const distanceKm = calculateHaversineDistanceKm(userLat, userLng, itemLat, itemLng);
        // Strictly filter to requested radius
        if (distanceKm > radiusKm) continue;

        const parts = (el.display_name || '').split(',').map((s: string) => s.trim());
        const cleanName = el.name || parts[0] || `${cat.label} Facility`;
        
        // Real address parsing from Nominatim address details
        const addr = el.address || {};
        const road = addr.road || addr.street || '';
        const suburb = addr.suburb || addr.neighbourhood || addr.city_district || '';
        const city = addr.city || addr.town || addr.county || '';
        const locality = [road, suburb, city].filter(Boolean).join(', ') || parts.slice(1, 4).join(', ') || 'Local Regional Area';
        const bearing = calculateBearing(userLat, userLng, itemLat, itemLng);

        // Real OpenStreetMap phone extraction
        const rawPhone =
          el.extratags?.phone ||
          el.extratags?.['contact:phone'] ||
          el.extratags?.['phone:emergency'] ||
          el.extratags?.['contact:mobile'] ||
          el.extratags?.['emergency:phone'] ||
          '';

        const cleanPhone = rawPhone ? rawPhone.trim() : '';

        // Status badges and secondary info
        let statusBadge = 'Emergency Facility';
        let statusType: 'urgent' | 'success' | 'warning' | 'info' = 'urgent';
        let secondaryInfo = cleanPhone
          ? `Public Healthcare Facility · Tel: ${cleanPhone}`
          : 'Public Healthcare Facility · Verify ICU admission on arrival';

        if (cat.resourceType === 'pharmacy') {
          statusBadge = cleanName.toLowerCase().includes('chemist') ? 'Medical Store' : 'Operating Pharmacy';
          statusType = 'success';
          secondaryInfo = cleanPhone
            ? `Licensed Dispensary · Desk: ${cleanPhone}`
            : 'Licensed Dispensary · In-store stock inquiry recommended';
        } else if (cat.resourceType === 'blood_bank') {
          statusBadge = 'Blood Storage Facility';
          statusType = 'urgent';
          secondaryInfo = cleanPhone
            ? `Blood Bank · Helpline: ${cleanPhone}`
            : 'Blood Bank · Clinical requisition & cross-match required';
        }

        results.push({
          id: `osm-${el.osm_id || Math.random().toString(36).substring(2, 9)}`,
          resourceType: cat.resourceType,
          name: cleanName,
          lat: itemLat,
          lng: itemLng,
          distanceKm,
          distanceFormatted: formatDistanceKm(distanceKm),
          bearing: Math.round(bearing),
          locality,
          address: el.display_name || locality,
          phone: cleanPhone,
          hasPhone: Boolean(cleanPhone),
          statusBadge,
          statusType,
          secondaryInfo,
          freshnessText: 'OpenStreetMap Verified',
          verified: true,
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${itemLat},${itemLng}`,
        });
      }
    } catch (err: any) {
      console.warn(`[PulseNet OSM] Notice querying ${cat.queryParam}:`, err.message);
    }
  }

  // Deduplicate by proximity coordinates within 60 meters
  const uniqueResults: OsmEmergencyItem[] = [];
  for (const item of results) {
    const isDuplicate = uniqueResults.some(
      (u) =>
        u.resourceType === item.resourceType &&
        calculateHaversineDistanceKm(u.lat, u.lng, item.lat, item.lng) < 0.06
    );
    if (!isDuplicate) {
      uniqueResults.push(item);
    }
  }

  // Save to cache
  osmCache.set(cacheKey, { timestamp: Date.now(), items: uniqueResults });

  return uniqueResults;
}
