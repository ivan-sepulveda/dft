// Server wrapper for the airports list route — sets metadata, renders AirportsClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import AirportsClient from './AirportsClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('airports')} | Duty Hunter`,
    description: 'Browse duty-free stores by airport.',
  }
}

export default function AirportsPage() {
  return <AirportsClient />
}
