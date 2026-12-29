// Server wrapper for the favorites route — sets metadata, renders FavoritesClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import FavoritesClient from './FavoritesClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('favorites')} | Duty Hunter`,
    description: 'Your favorited airports, brands, and products.',
  }
}

export default function FavoritesPage() {
  return <FavoritesClient />
}
