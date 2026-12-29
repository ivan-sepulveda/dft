import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { routing } from '@/i18n/routing'
import { SITE_URL } from '@/lib/siteUrl'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import '../globals.css'

// Root layout for all locale routes — validates the locale, sets up the
// next-intl provider and fonts, and renders the navbar.

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

// metadataBase is required for the file-based opengraph-image to be emitted as
// an absolute URL — crawlers reject relative og:image values.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Duty Hunter',
  description: 'Track duty-free products spotted at airports worldwide',
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const messages = await getMessages()
  const t = await getTranslations('a11y')

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <a href="#main-content" className="skip-link">
            {t('skipToContent')}
          </a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
