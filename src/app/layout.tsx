import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { ClientProviders } from '@/app/providers/ClientProviders';

const newsreaderDisplay = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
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

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://rexora-chi.vercel.app';

// Runs before first paint so a saved theme never flashes the wrong palette.
// Default is Night Grove ('dark') — Graphite, Mineral Jade & Warm Copper.
// Day Grove ('light'), Luxury, and AMOLED remain first-class user-selectable themes.
const themeBootstrapScript = `
(function () {
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem('rexora-theme-preference') || 'dark';
    if (theme === 'system') {
      theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    if (['dark', 'luxury', 'amoled', 'light'].indexOf(theme) === -1) theme = 'dark';
    root.classList.remove('dark', 'light', 'amoled', 'luxury');
    if (theme === 'amoled') root.classList.add('dark', 'amoled');
    else if (theme === 'light') root.classList.add('light');
    else if (theme === 'luxury') root.classList.add('luxury');
    else root.classList.add('dark');

    var gradient = localStorage.getItem('rexora-gradient-preset') || 'none';
    if (['sage', 'champagne', 'emerald-crimson', 'emerald', 'crimson', 'none'].indexOf(gradient) === -1) {
      gradient = 'none';
    }
    root.setAttribute('data-gradient', gradient);
    root.setAttribute('data-gradient-intensity',
      localStorage.getItem('rexora-gradient-intensity') === 'vivid' ? 'vivid' : 'subtle');
    root.setAttribute('data-gradient-animated',
      localStorage.getItem('rexora-gradient-animated') === '0' ? '0' : '1');
  } catch (error) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Rexora — Your Social Media Workspace',
    template: '%s · Rexora',
  },
  description:
    'Plan, review and schedule social content calmly across teams. Clip vertical video and record voice locally inside your browser.',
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
      'Plan, review and schedule social content calmly. Clip video and record voice on your own device.',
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
      'Plan, review and schedule social content calmly. Clip video and record voice on your own device.',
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
      className={`${newsreaderDisplay.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          id="theme-bootstrap"
          dangerouslySetInnerHTML={{ __html: themeBootstrapScript }}
        />
      </head>
      <body className="bg-background text-foreground antialiased selection:bg-primary/20 selection:text-foreground min-h-screen overflow-x-hidden font-sans">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
