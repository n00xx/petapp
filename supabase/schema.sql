-- PetApp Database Schema
-- Run this in your Supabase SQL editor to set up the database

-- Enable pgvector extension for embedding similarity search
create extension if not exists vector;

-- Sightings: photos of pets seen on the street
create table if not exists sightings (
  id uuid primary key default gen_random_uuid(),
  photo_url text not null,
  breed text,
  breed_confidence real,
  animal_type text not null default 'unknown' check (animal_type in ('dog', 'cat', 'unknown')),
  latitude double precision not null,
  longitude double precision not null,
  address text,
  user_id uuid not null,
  embedding vector(512),
  created_at timestamptz not null default now()
);

-- Lost pets: reported missing animals
create table if not exists lost_pets (
  id uuid primary key default gen_random_uuid(),
  photo_url text not null,
  name text not null,
  breed text,
  animal_type text not null default 'dog' check (animal_type in ('dog', 'cat', 'unknown')),
  description text,
  last_seen_latitude double precision not null,
  last_seen_longitude double precision not null,
  last_seen_address text,
  status text not null default 'lost' check (status in ('lost', 'found', 'reunited')),
  user_id uuid not null,
  contact_phone text,
  embedding vector(512),
  created_at timestamptz not null default now()
);

-- Indexes for geo queries
create index if not exists idx_sightings_location on sightings (latitude, longitude);
create index if not exists idx_sightings_created on sightings (created_at desc);
create index if not exists idx_sightings_animal_type on sightings (animal_type);
create index if not exists idx_lost_pets_status on lost_pets (status);
create index if not exists idx_lost_pets_location on lost_pets (last_seen_latitude, last_seen_longitude);

-- Vector similarity search index (IVFFlat for performance at scale)
create index if not exists idx_sightings_embedding on sightings
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Function: find similar sightings by embedding within a radius
create or replace function match_sightings(
  query_embedding vector(512),
  match_threshold float default 0.7,
  match_count int default 10,
  center_lat float default 0,
  center_lng float default 0,
  radius_km float default 5,
  days_back int default 30
)
returns table (
  id uuid,
  photo_url text,
  breed text,
  animal_type text,
  latitude double precision,
  longitude double precision,
  address text,
  created_at timestamptz,
  similarity float,
  distance_km float
)
language plpgsql
as $$
begin
  return query
  select
    s.id,
    s.photo_url,
    s.breed,
    s.animal_type,
    s.latitude,
    s.longitude,
    s.address,
    s.created_at,
    1 - (s.embedding <=> query_embedding) as similarity,
    (
      6371 * acos(
        cos(radians(center_lat)) * cos(radians(s.latitude)) *
        cos(radians(s.longitude) - radians(center_lng)) +
        sin(radians(center_lat)) * sin(radians(s.latitude))
      )
    ) as distance_km
  from sightings s
  where s.embedding is not null
    and s.created_at > now() - (days_back || ' days')::interval
    and 1 - (s.embedding <=> query_embedding) > match_threshold
    and (
      6371 * acos(
        cos(radians(center_lat)) * cos(radians(s.latitude)) *
        cos(radians(s.longitude) - radians(center_lng)) +
        sin(radians(center_lat)) * sin(radians(s.latitude))
      )
    ) < radius_km
  order by similarity desc
  limit match_count;
end;
$$;

-- Storage bucket for pet photos
-- Run in Supabase dashboard: create a public bucket called 'pet-photos'

-- Row Level Security (basic - adjust for your auth setup)
alter table sightings enable row level security;
alter table lost_pets enable row level security;

-- Allow anyone to read sightings and lost pets
create policy "Anyone can view sightings" on sightings for select using (true);
create policy "Anyone can view lost pets" on lost_pets for select using (true);

-- Allow authenticated users to insert
create policy "Auth users can insert sightings" on sightings for insert with check (true);
create policy "Auth users can insert lost pets" on lost_pets for insert with check (true);
