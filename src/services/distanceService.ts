/**
 * Geospatial Distance & Projection Utilities for PulseNet Emergency System
 * Real calculations based on the WGS-84 Haversine formula
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * @returns Distance in kilometers
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (lat1 === lat2 && lon1 === lon2) return 0;

  const toRad = (angle: number) => (angle * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;

  return Math.round(distance * 100) / 100; // 2 decimal places
}

/**
 * Formats a kilometer value into an emergency-friendly distance string
 * Example: 0.65 -> "650 m", 1.24 -> "1.2 km"
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 0.05) return 'Immediate vicinity (<50 m)';
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

export const formatDistanceKm = formatDistance;

/**
 * Calculates the initial compass bearing in degrees (0° to 360°) from point 1 to point 2
 */
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (angle: number) => (angle * Math.PI) / 180;
  const toDeg = (angle: number) => (angle * 180) / Math.PI;

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const θ = Math.atan2(y, x);
  return (toDeg(θ) + 360) % 360;
}

/**
 * Projects a target geospatial coordinate into a 2D percentage coordinate (0-100%)
 * centered on the user's GPS position (50%, 50%) for the Live Signal Grid.
 */
export function calculateRelativeCoordinates(
  userLat: number,
  userLng: number,
  targetLat: number,
  targetLng: number,
  maxDisplayRadiusKm: number = 8
): { x: number; y: number; distanceKm: number; bearing: number } {
  const distanceKm = calculateHaversineDistanceKm(userLat, userLng, targetLat, targetLng);
  const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);

  // Normalized distance fraction (clamped to 0.15 - 0.88 of radar radius)
  const normalizedDistance = Math.min(1, Math.max(0.12, distanceKm / Math.max(1, maxDisplayRadiusKm)));
  const radarRadiusPercent = 38 * normalizedDistance; // radius in percent from center (50, 50)

  // Convert bearing (0° = North = top = -Y) to radians
  const bearingRad = (bearing - 90) * (Math.PI / 180);

  const x = 50 + radarRadiusPercent * Math.cos(bearingRad);
  const y = 50 + radarRadiusPercent * Math.sin(bearingRad);

  return {
    x: Math.max(8, Math.min(92, Math.round(x * 10) / 10)),
    y: Math.max(12, Math.min(88, Math.round(y * 10) / 10)),
    distanceKm,
    bearing: Math.round(bearing),
  };
}

/**
 * Generates an external turn-by-turn navigation URL
 */
export function getDirectionsUrl(lat: number, lng: number, label?: string): string {
  const destination = label ? `${encodeURIComponent(label)}@${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}

