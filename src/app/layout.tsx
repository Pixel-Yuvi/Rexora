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

export const metadata: Metadata = {
  title: 'Rexora — Social Media Operations & Local Clipping Studio',
  description:
    'Minimal dark studio for creators and agencies: local MIT WebCodecs MP4 clipping, multi-channel previews, scheduling, and RBAC approvals.',
  icons: {
    icon: '/assets/branding/rexora-mark.svg',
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
