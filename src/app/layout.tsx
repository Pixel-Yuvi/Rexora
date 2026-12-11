import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { ClientProviders } from '@/app/providers/ClientProviders';

const bricolageDisplay = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://rexora-app.netlify.app';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Rexora — Your Social Media Workspace',
    template: '%s · Rexora',
  },
  description:
    'Plan, approve and schedule social content for YouTube, Instagram and Facebook. Clip video and record voice on your own device.',
  applicationName: 'Rexora',
  keywords: [
    'social media workspace',
    'social media calendar',
    'content scheduling',
    'creator workflow',
    'video clipping',
    'voiceover studio',
    'team approvals',
  ],
  alternates: { canonical: '/' },
  icons: {
    icon: '/assets/branding/rexora-mark.svg',
    apple: '/assets/branding/rexora-mark.svg',
  },
  openGraph: {
    type: 'website',
    siteName: 'Rexora',
    title: 'Rexora — Your Social Media Workspace',
    description:
      'Plan, approve and schedule social content. Clip video and record voice on your own device.',
    url: '/',
    images: [
      {
        url: '/docs-assets/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Rexora — your social media workspace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rexora — Your Social Media Workspace',
    description:
      'Plan, approve and schedule social content. Clip video and record voice on your own device.',
    images: ['/docs-assets/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${bricolageDisplay.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground antialiased selection:bg-primary/25 selection:text-foreground min-h-screen overflow-x-hidden font-sans">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
