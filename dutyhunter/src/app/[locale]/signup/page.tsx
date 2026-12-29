// Server wrapper for the signup route — sets metadata, renders SignUpClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import SignUpClient from './SignUpClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('signup')} | Duty Hunter`,
    description: 'Create a Duty Hunter account to start tracking duty-free finds.',
  }
}

export default function SignUpPage() {
  return <SignUpClient />
}
