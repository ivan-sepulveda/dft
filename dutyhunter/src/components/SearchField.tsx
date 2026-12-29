'use client'

// Search box for the list pages. Announces the number of matches to screen readers.
import { useTranslations } from 'next-intl'

type SearchFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  resultCount: number
}

export default function SearchField({ label, value, onChange, resultCount }: SearchFieldProps) {
  const t = useTranslations('a11y')

  return (
    <div style={{ marginBottom: '16px' }}>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        style={{
          width: '100%',
          padding: '10px 12px',
          fontSize: '15px',
          border: '1px solid var(--control-border)',
          borderRadius: '8px',
          boxSizing: 'border-box',
          background: '#1a1a1a',
          color: '#fff',
          colorScheme: 'dark',
        }}
      />
      <p role="status" className="sr-only">
        {value.trim() ? t('results', { count: resultCount }) : ''}
      </p>
    </div>
  )
}
