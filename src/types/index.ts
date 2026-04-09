export interface Sighting {
  id: string;
  photo_url: string;
  breed: string | null;
  breed_confidence: number | null;
  animal_type: 'dog' | 'cat' | 'unknown';
  latitude: number;
  longitude: number;
  address: string | null;
  user_id: string;
  created_at: string;
}

export interface LostPet {
  id: string;
  photo_url: string;
  name: string;
  breed: string | null;
  animal_type: 'dog' | 'cat' | 'unknown';
  description: string | null;
  last_seen_latitude: number;
  last_seen_longitude: number;
  last_seen_address: string | null;
  status: 'lost' | 'found' | 'reunited';
  user_id: string;
  contact_phone: string | null;
  created_at: string;
}

export interface SightingMatch {
  sighting: Sighting;
  similarity_score: number;
  distance_km: number;
}

export interface BreedResult {
  breed: string;
  confidence: number;
  traits: string[];
}

export interface LocationCoords {
  latitude: number;
  longitude: number;
}
