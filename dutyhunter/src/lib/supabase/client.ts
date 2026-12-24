// Singleton browser-side Supabase client, used throughout the client components.
import { createBrowserClient } from '@supabase/ssr'
import { DB_SCHEMA } from './config'

function createSchemaClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { db: { schema: DB_SCHEMA } }
  )
}

let client: ReturnType<typeof createSchemaClient> | undefined

export function createClient() {
  if (!client) {
    client = createSchemaClient()
  }
  return client
}
