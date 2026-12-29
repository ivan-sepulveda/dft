// Server wrapper for the profile edit route — sets metadata, renders EditProfileClient.
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import EditProfileClient from './EditProfileClient'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles')
  return {
    title: `${t('editProfile')} | Duty Hunter`,
    description: 'Update your display name and profile photo.',
  }
}

export default function EditProfilePage() {
  return <EditProfileClient />
}
