import { useState, useEffect, useCallback, useRef } from 'react';
import { UserLocationState } from '../types';

const DEFAULT_CENTER = {
  lat: 12.9716,
  lng: 77.5946,
  name: 'Central Metro Area (Fallback)',
};

export function useUserLocation() {
  const [locationState, setLocationState] = useState<UserLocationState>({
    latitude: DEFAULT_CENTER.lat,
    longitude: DEFAULT_CENTER.lng,
    accuracy: 15,
    timestamp: Date.now(),
    loading: false,
    error: null,
    status: 'prompt',
    isGps: false,
    locationName: DEFAULT_CENTER.name,
  });

  const watchIdRef = useRef<number | null>(null);

  const handleSuccess = useCallback(async (pos: GeolocationPosition) => {
    const { latitude, longitude, accuracy } = pos.coords;
    const isWeakGps = accuracy > 150;

    let resolvedName = `Live GPS Position (±${Math.round(accuracy)}m)`;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
        {
          headers: { 'User-Agent': 'PulseNetApp/1.0 (healthcare@pulsenet.health)' },
          signal: AbortSignal.timeout(3000),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const localPart = addr.suburb || addr.neighbourhood || addr.road || addr.village || '';
        const cityPart = addr.city || addr.town || addr.county || addr.state_district || '';
        if (localPart || cityPart) {
          resolvedName = [localPart, cityPart].filter(Boolean).join(', ');
        } else if (data.display_name) {
          resolvedName = data.display_name.split(',').slice(0, 2).join(', ').trim();
        }
      }
    } catch {
      // Gracefully use GPS coordinate format if reverse geocode is slow or offline
    }

    setLocationState({
      latitude,
      longitude,
      accuracy: Math.round(accuracy),
      timestamp: pos.timestamp || Date.now(),
      loading: false,
      error: null,
      status: isWeakGps ? 'weak_gps' : 'granted',
      isGps: true,
      locationName: resolvedName,
    });
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    let errorText = 'Unable to retrieve location.';
    let statusType: UserLocationState['status'] = 'unavailable';

    switch (err.code) {
      case err.PERMISSION_DENIED:
        errorText = 'Location access is required for nearby emergency discovery.';
        statusType = 'denied';
        break;
      case err.POSITION_UNAVAILABLE:
        errorText = 'Location services are currently unavailable.';
        statusType = 'unavailable';
        break;
      case err.TIMEOUT:
        errorText = 'GPS signal request timed out.';
        statusType = 'unavailable';
        break;
      default:
        errorText = err.message || 'Location error occurred.';
    }

    setLocationState((prev) => ({
      ...prev,
      loading: false,
      error: errorText,
      status: statusType,
      isGps: false,
    }));
  }, []);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationState((prev) => ({
        ...prev,
        loading: false,
        error: 'Geolocation is not supported by your browser.',
        status: 'unavailable',
        isGps: false,
      }));
      return;
    }

    setLocationState((prev) => ({
      ...prev,
      loading: true,
      error: null,
      status: 'locating',
    }));

    // 1. Instant getCurrentPosition
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleSuccess(pos);

        // 2. Start continuous watchPosition
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }

        watchIdRef.current = navigator.geolocation.watchPosition(
          handleSuccess,
          handleError,
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 5000,
          }
        );
      },
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 10000,
      }
    );
  }, [handleSuccess, handleError]);

  // Request browser location on mount and clean up watcher on unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      requestLocation();
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [requestLocation]);

  const setManualCoordinates = useCallback((lat: number, lng: number, name: string) => {
    setLocationState({
      latitude: lat,
      longitude: lng,
      accuracy: 10,
      timestamp: Date.now(),
      loading: false,
      error: null,
      status: 'granted',
      isGps: false,
      locationName: name,
    });
  }, []);

  return {
    ...locationState,
    requestLocation,
    setManualCoordinates,
  };
}
