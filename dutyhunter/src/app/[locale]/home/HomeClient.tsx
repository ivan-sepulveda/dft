'use client'

// Signed-in home feed showing the 5 most recent sightings.
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { createClient } from '@/lib/supabase/client'
import SightingPhotos from '@/components/SightingPhotos'
import { BUCKETS } from '@/lib/supabase/config'

type Sighting = {
  id: string
  seen_at: string
  notes: string | null
  created_at: string
  user_id: string
  products: {
    product_line: string
    variant: string | null
    brands: { name: string } | null
  } | null
  stores: {
    store_name: string | null
    terminal: string
    airports: {
      iata_code: string
      airport_name: string
    } | null
  } | null
}

type SightingPhoto = {
  id: string
  sighting_id: string
  storage_path: string
}

function productName({ products }: Sighting) {
  if (!products) return ''
  const brand = products.brands?.name ? `${products.brands.name} — ` : ''
  const variant = products.variant ? ` (${products.variant})` : ''
  return `${brand}${products.product_line}${variant}`
}

export default function HomeClient() {
  const router = useRouter()
  const supabase = createClient()
  const t = useTranslations('feed')
  const tSightings = useTranslations('sightings')
  const tA11y = useTranslations('a11y')
  const [usernames, setUsernames] = useState<Record<string, string>>({})
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [sightings, setSightings] = useState<Sighting[]>([])
  const [loading, setLoading] = useState(true)
  const [photoUrls, setPhotoUrls] = useState<Record<string, string[]>>({})

  useEffect(() => {
    async function checkAuth() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace('/login')
        return
      }

      setCheckingAuth(false)
    }

    checkAuth()
  }, [])

  useEffect(() => {
    async function loadFeed() {
      const { data, error } = await supabase
        .from('sightings')
        .select(
          `
          id,
          seen_at,
          notes,
          created_at,
          user_id,
          products ( product_line, variant, brands ( name ) ),
          stores ( store_name, terminal, airports ( iata_code, airport_name ) )
        `
        )
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) {
        console.error('Failed to load feed:', error.message, error.details, error.hint, error.code)
      }

      setSightings((data as unknown as Sighting[]) ?? [])
      setLoading(false)
    }

    loadFeed()
  }, [])

  useEffect(() => {
    async function loadUsernames() {
      if (sightings.length === 0) return

      const userIds = [...new Set(sightings.map((s) => s.user_id))]

      const { data } = await supabase.from('profiles').select('id, username').in('id', userIds)

      const map: Record<string, string> = {}
      ;(data ?? []).forEach((row: { id: string; username: string | null }) => {
        if (row.username) map[row.id] = row.username
      })

      setUsernames(map)
    }

    loadUsernames()
  }, [sightings])

  useEffect(() => {
    async function loadPhotos() {
      if (sightings.length === 0) return

      const sightingIds = sightings.map((s) => s.id)

      const { data: photos, error } = await supabase
        .from('sighting_photos')
        .select('id, sighting_id, storage_path')
        .in('sighting_id', sightingIds)

      if (error) {
        console.error('Failed to load sighting photos:', error.message)
        return
      }

      const photoRows = (photos ?? []) as SightingPhoto[]

      const urlsBySighting: Record<string, string[]> = {}

      photoRows.forEach((photo) => {
        const { data: urlData } = supabase.storage
          .from(BUCKETS.sightingPhotos)
          .getPublicUrl(photo.storage_path)

        if (!urlsBySighting[photo.sighting_id]) {
          urlsBySighting[photo.sighting_id] = []
        }
        urlsBySighting[photo.sighting_id].push(urlData.publicUrl)
      })

      setPhotoUrls(urlsBySighting)
    }

    loadPhotos()
  }, [sightings])

  if (checkingAuth) return null

  return (
    <div style={{ padding: '32px', maxWidth: '640px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px' }}>{t('title')}</h1>

      {loading ? null : sightings.length === 0 ? (
        <p style={{ fontSize: '14px', color: 'var(--muted)' }}>{t('empty')}</p>
      ) : (
        <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {sightings.map((sighting) => (
            <li
              key={sighting.id}
              style={{
                border: '1px solid #333',
                borderRadius: '10px',
                padding: '16px',
              }}
            >
              <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>
                {productName(sighting)}
              </h2>

              <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '8px' }}>
                {sighting.stores?.airports?.iata_code} — {sighting.stores?.airports?.airport_name}
                {' · '}
                {sighting.stores?.store_name ?? tSightings('dutyFreeFallback')} (
                {tSightings('terminal')} {sighting.stores?.terminal})
              </div>

              <SightingPhotos urls={photoUrls[sighting.id]} product={productName(sighting)} />

              {sighting.notes && (
                <p style={{ fontSize: '14px', color: 'var(--soft)', marginBottom: '8px' }}>
                  {sighting.notes}
                </p>
              )}

              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {t('reportedBy')} {usernames[sighting.user_id] ?? tA11y('someone')} · {t('seenOn')}{' '}
                {new Date(sighting.seen_at).toLocaleDateString()}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/sightings/new"
        style={{
          display: 'inline-block',
          marginTop: '24px',
          padding: '12px 24px',
          fontSize: '15px',
          fontWeight: 600,
          color: '#fff',
          background: '#111',
          borderRadius: '8px',
          textDecoration: 'none',
        }}
      >
        <span aria-hidden="true">+ </span>
        {tSightings('newSighting')}
      </Link>
    </div>
  )
}
