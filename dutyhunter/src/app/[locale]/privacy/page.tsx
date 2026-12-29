// Public privacy page.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import LegalPage from '@/components/LegalPage'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legal')
  return {
    title: `${t('privacy')} | Duty Hunter`,
    description: 'What personal information Duty Hunter collects, and what happens to it.',
  }
}

export default function PrivacyPage() {
  return <LegalPage document="privacy" />
}
