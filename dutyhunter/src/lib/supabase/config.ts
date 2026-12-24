// This app shares one Supabase project with other demos, so its tables live in
// their own Postgres schema and its storage buckets carry a prefix.
// See db/shared/dft.sql.
export const DB_SCHEMA = 'dft'

export const BUCKETS = {
  sightingPhotos: 'dft-sighting-photos',
  avatars: 'dft-avatars',
} as const
