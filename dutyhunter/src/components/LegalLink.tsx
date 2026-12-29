// Link to a legal page. Opens a new tab, so nobody loses a half-filled form.
import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export default function LegalLink({
  href,
  children,
}: {
  href: '/terms' | '/privacy'
  children: ReactNode
}) {
  const t = useTranslations('legal')

  return (
    <Link href={href} target="_blank" style={{ textDecoration: 'underline' }}>
      {children}
      <span className="sr-only"> {t('newTab')}</span>
    </Link>
  )
}
