'use client'

// Brands list page, with search and favoriting.
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { createClient } from '@/lib/supabase/client'
import SearchField from '@/components/SearchField'
import { normalizeForSearch } from '@/lib/normalizeForSearch'

type Brand = {
  id: string
  name: string
}

export default function BrandsClient() {
  const supabase = createClient()
  const t = useTranslations('brandsPage')
  const tAirportsPage = useTranslations('airportsPage')

  const [brands, setBrands] = useState<Brand[]>([])
  const [searchText, setSearchText] = useState('')
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set())
  const [userId, setUserId] = useState<string | null>(null)
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    async function loadBrands() {
      const { data } = await supabase.from('brands').select('id, name').order('name')

      setBrands(data ?? [])
    }

    loadBrands()
  }, [])

  useEffect(() => {
    async function loadFavorites() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      setUserId(user.id)

      const { data } = await supabase
        .from('favorite_brands')
        .select('brand_id')
        .eq('user_id', user.id)

      const favoriteRows = (data ?? []) as { brand_id: string }[]
      setFavoriteIds(new Set(favoriteRows.map((row) => row.brand_id)))
    }

    loadFavorites()
  }, [])

  async function toggleFavorite(brandId: string) {
    if (!userId || pendingIds.has(brandId)) return

    const isFavorite = favoriteIds.has(brandId)

    setPendingIds((prev) => new Set(prev).add(brandId))

    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (isFavorite) {
        next.delete(brandId)
      } else {
        next.add(brandId)
      }
      return next
    })

    if (isFavorite) {
      const { error } = await supabase
        .from('favorite_brands')
        .delete()
        .eq('user_id', userId)
        .eq('brand_id', brandId)

      if (error) {
        console.error('Failed to remove favorite:', error.message)
        setFavoriteIds((prev) => new Set(prev).add(brandId))
      }
    } else {
      const { error } = await supabase
        .from('favorite_brands')
        .insert({ user_id: userId, brand_id: brandId })

      if (error) {
        console.error('Failed to add favorite:', error.message)
        setFavoriteIds((prev) => {
          const next = new Set(prev)
          next.delete(brandId)
          return next
        })
      }
    }

    setPendingIds((prev) => {
      const next = new Set(prev)
      next.delete(brandId)
      return next
    })
  }

  const displayedBrands = searchText.trim()
    ? brands.filter((b) =>
        normalizeForSearch(b.name).includes(normalizeForSearch(searchText.trim()))
      )
    : brands

  return (
    <div style={{ padding: '32px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '24px' }}>{t('title')}</h1>

      <SearchField
        label={t('searchPlaceholder')}
        value={searchText}
        onChange={setSearchText}
        resultCount={displayedBrands.length}
      />

      {displayedBrands.length === 0 ? (
        <p style={{ fontSize: '14px', color: 'var(--muted)' }}>{t('noResults')}</p>
      ) : (
        <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {displayedBrands.map((brand) => {
            const isFavorite = favoriteIds.has(brand.id)
            return (
              <li
                key={brand.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '14px 16px',
                  border: '1px solid #333',
                  borderRadius: '8px',
                }}
              >
                <div>{brand.name}</div>

                <button
                  type="button"
                  onClick={() => toggleFavorite(brand.id)}
                  disabled={!userId}
                  aria-label={tAirportsPage(isFavorite ? 'removeFromFavorites' : 'addToFavorites', {
                    name: brand.name,
                  })}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    cursor: userId ? 'pointer' : 'default',
                    fontSize: '20px',
                    color: isFavorite ? 'var(--star)' : 'var(--muted)',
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
