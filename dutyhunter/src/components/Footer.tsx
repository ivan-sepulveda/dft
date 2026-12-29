// Small footer with the legal links, shown under every page.
import { useTranslations } from 'next-intl'
import LegalLink from './LegalLink'

export default function Footer() {
  const t = useTranslations('legal')

  return (
    <footer
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '4px 20px',
        padding: '16px 24px',
        fontSize: '12px',
        color: 'var(--muted)',
      }}
    >
      <LegalLink href="/terms">{t('terms')}</LegalLink>
      <LegalLink href="/privacy">{t('privacy')}</LegalLink>
    </footer>
  )
}
