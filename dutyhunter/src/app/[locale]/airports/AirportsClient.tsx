'use client'

// Airports list page, with search and favoriting.
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { createClient } from '@/lib/supabase/client'
import { useMessages } from 'next-intl'
import SearchField from '@/components/SearchField'
import { normalizeForSearch } from '@/lib/normalizeForSearch'
import type { LocaleMessages } from '@/lib/localeMessages'

type Airport = {
  id: string
  iata_code: string
  airport_name: string
  city: string | null
  country_code: string | null
}

export default function AirportsClient() {
  const supabase = createClient()
  const t = useTranslations('airportsPage')
  const pathname = usePathname()

  const [airports, setAirports] = useState<Airport[]>([])
  const [searchText, setSearchText] = useState('')
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())
  const [userId, setUserId] = useState<string | null>(null)
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())
  const messages = useMessages() as unknown as LocaleMessages
  const tLocation = (city: string) => messages.locations?.[city] ?? city
  const tCountry = (code: string) => messages.countries?.[code] ?? code

  useEffect(() => {
    async function loadAirports() {
      const { data } = await supabase
        .from('airports')
        .select('id, iata_code, airport_name, city, country_code')
        .order('iata_code')

      setAirports(data ?? [])
    }

    loadAirports()
  }, [])

  useEffect(() => {
    async function loadFavorites() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      setUserId(user.id)

      const { data } = await supabase
        .from('favorite_airports')
        .select('airport_id')
        .eq('user_id', user.id)

      const favoriteRows = (data ?? []) as { airport_id: string }[]
      setFavoriteIds(new Set(favoriteRows.map((row) => row.airport_id)))
    }

    loadFavorites()
  }, [])

  async function toggleFavorite(airportId: string) {
    if (!userId || pendingIds.has(airportId)) return

    const isFavorite = favoriteIds.has(airportId)

    setPendingIds((prev) => new Set(prev).add(airportId))

    // Optimistic update
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (isFavorite) {
        next.delete(airportId)
      } else {
        next.add(airportId)
      }
      return next
    })

    if (isFavorite) {
      const { error } = await supabase
        .from('favorite_airports')
        .delete()
        .eq('user_id', userId)
        .eq('airport_id', airportId)

      if (error) {
        console.error('Failed to remove favorite:', error)
        setFavoriteIds((prev) => new Set(prev).add(airportId))
      }
    } else {
      const { error } = await supabase
        .from('favorite_airports')
        .insert({ user_id: userId, airport_id: airportId })

      if (error) {
        console.error('Failed to add favorite:', error)
        setFavoriteIds((prev) => {
          const next = new Set(prev)
          next.delete(airportId)
          return next
        })
      }
    }

    setPendingIds((prev) => {
      const next = new Set(prev)
      next.delete(airportId)
      return next
    })
  }

  const displayedAirports = searchText.trim()
    ? airports.filter((a) => {
        const translatedCity = a.city ? tLocation(a.city) : ''
        const translatedCountry = a.country_code ? tCountry(a.country_code) : ''
        const haystack = normalizeForSearch(
          `${a.iata_code} ${a.airport_name} ${a.city ?? ''} ${translatedCity} ${a.country_code ?? ''} ${translatedCountry}`
        )
        return haystack.includes(normalizeForSearch(searchText.trim()))
      })
    : airports
  const isListView = pathname === '/airports'
  const isMapView = pathname === '/airports/map'

  return (
    <div style={{ padding: '32px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px' }}>{t('title')}</h1>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <Link
          href="/airports"
          aria-current={isListView ? 'page' : undefined}
          style={{
            padding: '8px 16px',
            fontSize: '14px',
            fontWeight: 600,
            borderRadius: '8px',
            border: '1px solid #333',
            background: isListView ? '#111' : 'transparent',
            color: isListView ? '#fff' : 'var(--soft)',
            textDecoration: 'none',
            display: 'inline-block',
          }}
        >
          {t('listView')}
        </Link>
        <Link
          href="/airports/map"
          aria-current={isMapView ? 'page' : undefined}
          style={{
            padding: '8px 16px',
            fontSize: '14px',
            fontWeight: 600,
            borderRadius: '8px',
            border: '1px solid #333',
            background: isMapView ? '#111' : 'transparent',
            color: isMapView ? '#fff' : 'var(--soft)',
            textDecoration: 'none',
            display: 'inline-block',
          }}
        >
          {t('mapView')}
        </Link>
      </div>

      <SearchField
        label={t('searchPlaceholder')}
        value={searchText}
        onChange={setSearchText}
        resultCount={displayedAirports.length}
      />

      {displayedAirports.length === 0 ? (
        <p style={{ fontSize: '14px', color: 'var(--muted)' }}>{t('noResults')}</p>
      ) : (
        <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {displayedAirports.map((airport) => {
            const isFavorite = favoriteIds.has(airport.id)
            return (
              <li
                key={airport.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '14px 16px',
                  border: '1px solid #333',
                  borderRadius: '8px',
                  position: 'relative',
                }}
              >
                <Link href={`/airports/${airport.id}`} prefetch={false} className="card-link">
                  <strong>{airport.iata_code}</strong> — {airport.airport_name}
                  {airport.city ? ` — ${tLocation(airport.city)}` : ''}
                </Link>

                <button
                  type="button"
                  onClick={() => toggleFavorite(airport.id)}
                  disabled={!userId}
                  aria-label={t(isFavorite ? 'removeFromFavorites' : 'addToFavorites', {
                    name: airport.airport_name,
                  })}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    cursor: userId ? 'pointer' : 'default',
                    fontSize: '20px',
                    color: isFavorite ? 'var(--star)' : 'var(--muted)',
                    position: 'relative',
                    zIndex: 1,
                    lineHeight: 1,
                    flexShrink: 0,
                  }}
                >
                  {isFavorite ? '★' : '☆'}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
