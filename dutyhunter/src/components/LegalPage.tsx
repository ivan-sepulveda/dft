// Renders one of the legal texts. They use a small part of Markdown:
// "## " headings, "- " lists, **bold** and [text](/path).
import type { ReactNode } from 'react'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { LEGAL_TEXTS, type LegalDocument } from '@/content/legal'
import { LEGAL_VERSION } from '@/content/legal/version'

const INLINE = /(\*\*.+?\*\*|\[.+?\]\(.+?\)|[\w.]+@[\w.]+\.\w+)/

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    const link = part.match(/^\[(.+)\]\((.+)\)$/)
    if (link) {
      return (
        <Link key={i} href={link[2]} style={{ textDecoration: 'underline' }}>
          {link[1]}
        </Link>
      )
    }
    if (/^[\w.]+@[\w.]+\.\w+$/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`} style={{ textDecoration: 'underline' }}>
          {part}
        </a>
      )
    }
    return part
  })
}

function renderBlock(block: string, key: number): ReactNode {
  if (block.startsWith('## ')) {
    return (
      <h2 key={key} style={{ fontSize: '20px', fontWeight: 600, margin: '36px 0 12px' }}>
        {block.slice(3)}
      </h2>
    )
  }
  if (block.startsWith('- ')) {
    return (
      <ul key={key} style={{ listStyle: 'disc', paddingLeft: '22px', marginBottom: '16px' }}>
        {block.split('\n').map((line, i) => (
          <li key={i} style={{ marginBottom: '6px' }}>
            {renderInline(line.slice(2))}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <p key={key} style={{ marginBottom: '16px' }}>
      {renderInline(block)}
    </p>
  )
}

export default async function LegalPage({ document }: { document: LegalDocument }) {
  const locale = await getLocale()
  const t = await getTranslations('legal')
  const format = await getFormatter()
  const date = format.dateTime(new Date(`${LEGAL_VERSION}T12:00:00Z`), {
    dateStyle: 'long',
    timeZone: 'UTC',
  })

  return (
    <article
      style={{
        width: '100%',
        maxWidth: '720px',
        margin: '0 auto',
        padding: '48px 24px',
        fontSize: '15px',
        lineHeight: 1.7,
        overflowWrap: 'break-word',
      }}
    >
      <h1 style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.3, marginBottom: '8px' }}>
        {t(document)}
      </h1>
      <p style={{ color: 'var(--muted)', marginBottom: '32px' }}>{t('lastUpdated', { date })}</p>
      {LEGAL_TEXTS[document][locale].trim().split('\n\n').map(renderBlock)}
    </article>
  )
}
