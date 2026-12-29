'use client'

// Thumbnails of the photos attached to one sighting.
import Image from 'next/image'
import { useTranslations } from 'next-intl'

export default function SightingPhotos({
  urls,
  product,
}: {
  urls: string[] | undefined
  product: string
}) {
  const t = useTranslations('a11y')

  if (!urls || urls.length === 0) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
      {urls.map((url, i) => (
        <div
          key={i}
          style={{
            position: 'relative',
            width: '100px',
            height: '100px',
            borderRadius: '8px',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <Image
            src={url}
            alt={t('sightingPhoto', { number: i + 1, total: urls.length, product })}
            fill
            sizes="100px"
            style={{ objectFit: 'cover' }}
          />
        </div>
      ))}
    </div>
  )
}
