// Server wrapper for the products list route — sets metadata, renders ProductsClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ProductsClient from './ProductsClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('products')} | Duty Hunter`,
    description: 'Browse duty-free products by brand.',
  }
}

export default function ProductsPage() {
  return <ProductsClient />
}
