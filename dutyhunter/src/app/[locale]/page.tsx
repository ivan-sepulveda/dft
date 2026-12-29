// Server wrapper for the landing route — sets metadata, renders LandingClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import LandingClient from './LandingClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: t('landing'),
    description: 'Discover and report duty-free products spotted at airports around the world.',
  }
}

export default function LandingPage() {
  return <LandingClient />
}
