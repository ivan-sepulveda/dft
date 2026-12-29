// Server wrapper for the reset-password route — sets metadata, renders ResetPasswordClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ResetPasswordClient from './ResetPasswordClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('resetPassword')} | Duty Hunter`,
    description: 'Choose a new password for your Duty Hunter account.',
  }
}

export default function ResetPasswordPage() {
  return <ResetPasswordClient />
}
