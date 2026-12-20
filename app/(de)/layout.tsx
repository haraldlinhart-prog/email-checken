import type { Metadata } from 'next'
import '../globals.css'
import { SITE } from '../components/i18n'

import Pan21Counter from '../Pan21Counter';
// Defaults for German pages. Every page sets its own canonical/hreflang;
// the layout deliberately has none, so no page inherits the home canonical.
export const metadata: Metadata = {
  title: 'E-Mail-Sicherheitscheck: SPF, DKIM, DMARC prüfen | email-checken.de',
  description: 'Kostenloser E-Mail-Sicherheitscheck: SPF, DKIM, DMARC, Blacklists, MX und mehr – sofort und ohne Anmeldung.',
  metadataBase: new URL(SITE),
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'E-Mail-Sicherheitscheck | email-checken.de',
    description: 'SPF, DKIM, DMARC, Blacklists – prüfen Sie Ihre Domain sofort und kostenlos.',
    url: SITE,
    siteName: 'email-checken.de',
    type: 'website',
    locale: 'de_DE',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}<Pan21Counter /></body>
    </html>
  )
}
