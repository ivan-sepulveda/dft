// Server wrapper for the new-sighting route — sets metadata, renders NewSightingClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import NewSightingClient from './NewSightingClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('newSighting')} | Duty Hunter`,
    description: 'Report a duty-free product you spotted at an airport.',
  }
}

export default function NewSightingPage() {
  return <NewSightingClient />
}
