// Server wrapper for the home feed route — sets metadata, renders HomeClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import HomeClient from './HomeClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('home')} | Duty Hunter`,
    description: 'See the latest duty-free sightings reported by the community.',
  }
}

export default function HomePage() {
  return <HomeClient />
}
