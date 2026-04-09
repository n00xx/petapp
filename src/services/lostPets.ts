import { supabase } from '../constants/supabase';
import type { LostPet, SightingMatch, LocationCoords } from '../types';

export async function reportLostPet(params: {
  photoUri: string;
  name: string;
  breed: string | null;
  animalType: 'dog' | 'cat' | 'unknown';
  description: string | null;
  lastSeenLocation: LocationCoords;
  lastSeenAddress: string | null;
  contactPhone: string | null;
}): Promise<LostPet> {
  const fileName = `lost-${Date.now()}.jpg`;
  const photoUrl = await uploadPhoto(params.photoUri, fileName);

  const { data, error } = await supabase
    .from('lost_pets')
    .insert({
      photo_url: photoUrl,
      name: params.name,
      breed: params.breed,
      animal_type: params.animalType,
      description: params.description,
      last_seen_latitude: params.lastSeenLocation.latitude,
      last_seen_longitude: params.lastSeenLocation.longitude,
      last_seen_address: params.lastSeenAddress,
      contact_phone: params.contactPhone,
      user_id: 'anonymous', // Replace with real auth
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to report lost pet: ${error.message}`);
  return data;
}

export async function getActiveLostPets(location?: LocationCoords): Promise<LostPet[]> {
  const { data, error } = await supabase
    .from('lost_pets')
    .select('*')
    .eq('status', 'lost')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(`Failed to fetch lost pets: ${error.message}`);
  return data ?? [];
}

export async function searchMatches(
  _photoUri: string,
  location: LocationCoords,
  radiusKm: number = 5,
): Promise<SightingMatch[]> {
  // TODO: Replace with real CLIP embedding + match_sightings RPC call
  // Real implementation:
  // 1. Send photo to embedding API to get CLIP vector
  // 2. Call supabase.rpc('match_sightings', { query_embedding, center_lat, center_lng, radius_km })
  // 3. Return ranked matches

  // Mock: return recent sightings as "matches" with fake similarity scores
  const { data, error } = await supabase
    .from('sightings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) throw new Error(`Failed to search matches: ${error.message}`);

  return (data ?? []).map((sighting) => ({
    sighting,
    similarity_score: 0.5 + Math.random() * 0.45,
    distance_km: Math.random() * radiusKm,
  })).sort((a, b) => b.similarity_score - a.similarity_score);
}

export async function updateLostPetStatus(id: string, status: 'found' | 'reunited'): Promise<void> {
  const { error } = await supabase
    .from('lost_pets')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error(`Failed to update status: ${error.message}`);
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
