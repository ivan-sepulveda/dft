// Server wrapper for the forgot-password route — sets metadata, renders ForgotPasswordClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ForgotPasswordClient from './ForgotPasswordClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('forgotPassword')} | Duty Hunter`,
    description: 'Reset your Duty Hunter account password.',
  }
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordClient />
}
