// Server wrapper for the login route — sets metadata, renders LoginClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import LoginClient from './LoginClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('login')} | Duty Hunter`,
    description: 'Log in to your Duty Hunter account.',
  }
}

export default function LoginPage() {
  return <LoginClient />
}
