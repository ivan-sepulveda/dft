// Server wrapper for the brands list route — sets metadata, renders BrandsClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import BrandsClient from './BrandsClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('brands')} | Duty Hunter`,
    description: 'Browse duty-free brands.',
  }
}

export default function BrandsPage() {
  return <BrandsClient />
}
