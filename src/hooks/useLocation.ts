import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import type { LocationCoords } from '../types';

// Default: Mexico City center (Zócalo)
const DEFAULT_LOCATION: LocationCoords = {
  latitude: 19.4326,
  longitude: -99.1332,
};

export function useLocation() {
  const [location, setLocation] = useState<LocationCoords>(DEFAULT_LOCATION);
  const [address, setAddress] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setHasPermission(status === 'granted');

        if (status === 'granted') {
          const current = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const coords = {
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
          };
          setLocation(coords);

          try {
            const [reverseGeo] = await Location.reverseGeocodeAsync(coords);
            if (reverseGeo) {
              const parts = [reverseGeo.street, reverseGeo.district, reverseGeo.city].filter(Boolean);
              setAddress(parts.join(', '));
            }
          } catch {
            // Reverse geocoding can fail silently
          }
        }
      } catch {
        // Location unavailable, use default
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { location, address, hasPermission, loading };
}
