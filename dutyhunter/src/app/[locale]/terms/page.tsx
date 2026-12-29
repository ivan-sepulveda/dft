// Public terms page.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import LegalPage from '@/components/LegalPage'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legal')
  return {
    title: `${t('terms')} | Duty Hunter`,
    description: 'The terms for using Duty Hunter.',
  }
}

export default function TermsPage() {
  return <LegalPage document="terms" />
}
