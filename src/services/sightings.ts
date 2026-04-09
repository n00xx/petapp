import { supabase } from '../constants/supabase';
import type { Sighting, LocationCoords } from '../types';

export async function createSighting(params: {
  photoUri: string;
  breed: string | null;
  breedConfidence: number | null;
  animalType: 'dog' | 'cat' | 'unknown';
  location: LocationCoords;
  address: string | null;
}): Promise<Sighting> {
  const fileName = `sighting-${Date.now()}.jpg`;
  const photoUrl = await uploadPhoto(params.photoUri, fileName);

  const { data, error } = await supabase
    .from('sightings')
    .insert({
      photo_url: photoUrl,
      breed: params.breed,
      breed_confidence: params.breedConfidence,
      animal_type: params.animalType,
      latitude: params.location.latitude,
      longitude: params.location.longitude,
      address: params.address,
      user_id: await getOrCreateUserId(),
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create sighting: ${error.message}`);
  return data;
}

export async function getSightings(params: {
  location?: LocationCoords;
  radiusKm?: number;
  animalType?: 'dog' | 'cat' | 'all';
  limit?: number;
}): Promise<Sighting[]> {
  let query = supabase
    .from('sightings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(params.limit ?? 50);

  if (params.animalType && params.animalType !== 'all') {
    query = query.eq('animal_type', params.animalType);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Failed to fetch sightings: ${error.message}`);
  return data ?? [];
}

export async function getRecentSightingsNearby(
  location: LocationCoords,
  radiusKm: number = 5,
  daysBack: number = 7,
): Promise<Sighting[]> {
  const minLat = location.latitude - (radiusKm / 111);
  const maxLat = location.latitude + (radiusKm / 111);
  const minLng = location.longitude - (radiusKm / (111 * Math.cos(location.latitude * Math.PI / 180)));
  const maxLng = location.longitude + (radiusKm / (111 * Math.cos(location.latitude * Math.PI / 180)));

  const since = new Date();
  since.setDate(since.getDate() - daysBack);

  const { data, error } = await supabase
    .from('sightings')
    .select('*')
    .gte('latitude', minLat)
    .lte('latitude', maxLat)
    .gte('longitude', minLng)
    .lte('longitude', maxLng)
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch nearby sightings: ${error.message}`);
  return data ?? [];
}

async function uploadPhoto(uri: string, fileName: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(fileName, blob, { contentType: 'image/jpeg' });

  if (error) throw new Error(`Failed to upload photo: ${error.message}`);

  const { data } = supabase.storage.from('pet-photos').getPublicUrl(fileName);
  return data.publicUrl;
}

// Simple anonymous user ID persisted on device
let cachedUserId: string | null = null;

async function getOrCreateUserId(): Promise<string> {
  if (cachedUserId) return cachedUserId;

  // For MVP, generate a random UUID as anonymous user ID
  // Replace with proper auth (Supabase Auth) before production
  const id = crypto.randomUUID?.() ?? `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  cachedUserId = id;
  return id;
}
