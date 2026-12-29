// Public "What is Duty Hunter?" page — screenshots of the app with a short
// description under each, for visitors who don't have an account.
import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import mapShot from './map.png'
import productsShot from './products.png'
import reportShot from './report.png'
import sightingShot from './sighting.png'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('demo')} | Duty Hunter`,
    description:
      'See how Duty Hunter helps travelers find and report duty-free products at airports around the world.',
  }
}

const SCREENS = [
  { key: 'map', image: mapShot },
  { key: 'products', image: productsShot },
  { key: 'sighting', image: sightingShot },
  { key: 'report', image: reportShot },
] as const

export default async function DemoPage() {
  const t = await getTranslations('demo')
  const tAuth = await getTranslations('auth')

  return (
    <div style={{ width: '100%', maxWidth: '760px', margin: '0 auto', padding: '48px 24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '16px' }}>{t('title')}</h1>
      <p style={{ fontSize: '17px', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '48px' }}>
        {t('intro')}
      </p>

      {SCREENS.map(({ key, image }, i) => (
        <figure key={key} style={{ margin: '0 0 56px' }}>
          <Image
            src={image}
            alt={t(`${key}.alt`)}
            sizes="(max-width: 760px) 100vw, 712px"
            preload={i === 0}
            style={{
              width: '100%',
              height: 'auto',
              border: '1px solid #333',
              borderRadius: '10px',
            }}
          />
          <figcaption style={{ marginTop: '16px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '6px' }}>
              {t(`${key}.title`)}
            </h2>
            <p style={{ fontSize: '15px', color: 'var(--muted)', lineHeight: 1.6 }}>
              {t(`${key}.description`)}
            </p>
          </figcaption>
        </figure>
      ))}

      <div style={{ textAlign: 'center' }}>
        <Link
          href="/signup"
          style={{
            display: 'inline-block',
            padding: '12px 24px',
            fontSize: '15px',
            fontWeight: 600,
            color: '#111',
            background: '#fff',
            border: '1px solid #d4d4d4',
            borderRadius: '8px',
            textDecoration: 'none',
          }}
        >
          {tAuth('signupTitle')}
        </Link>
      </div>
    </div>
  )
}
