// The legal texts by document and locale. They live here rather than in the
// message files because those are sent to the browser with every page.
import type { Locale } from 'next-intl'
import privacyEn from './privacy.en'
import privacyEs from './privacy.es'
import privacyFr from './privacy.fr'
import privacyIt from './privacy.it'
import termsEn from './terms.en'
import termsEs from './terms.es'
import termsFr from './terms.fr'
import termsIt from './terms.it'

export type LegalDocument = 'terms' | 'privacy'

export const LEGAL_TEXTS: Record<LegalDocument, Record<Locale, string>> = {
  terms: { en: termsEn, es: termsEs, fr: termsFr, it: termsIt },
  privacy: { en: privacyEn, es: privacyEs, fr: privacyFr, it: privacyIt },
}
