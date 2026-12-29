// Server wrapper for the airport map route — sets metadata, renders AirportsMapClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import AirportsMapClient from './AirportsMapClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('airportMap')} | Duty Hunter`,
    description: 'Explore airports with duty-free stores on the map.',
  }
}

export default function AirportsMapPage() {
  return <AirportsMapClient />
}
