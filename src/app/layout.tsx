import type { Metadata, Viewport } from 'next';
import { Inter }                   from 'next/font/google';
import { Toaster }                 from 'sonner';
import Providers from './providers';
import AIBot     from '@/components/AIBot';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const BASE = process.env.NEXTAUTH_URL ?? 'https://codecraftr.dev';

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title:        { default: 'CodeCraftr – Design to Code, Instantly', template: '%s | CodeCraftr' },
  description:  'Transform Figma, Sketch, and Adobe XD files into production-ready React, Vue, and Svelte components with Tailwind CSS. AI-powered, accessible, and ready to ship.',
  keywords:     ['figma to react', 'design to code', 'tailwind css generator', 'ai code generation', 'sketch to vue', 'adobe xd to svelte', 'accessibility checker'],
  authors:      [{ name: 'CodeCraftr' }],
  creator:      'CodeCraftr',
  robots:       { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  openGraph: {
    type:        'website',
    locale:      'en_US',
    url:         BASE,
    siteName:    'CodeCraftr',
    title:       'CodeCraftr – Design to Code, Instantly',
    description: 'AI-powered platform that converts Figma, Sketch, and XD files into React, Vue, and Svelte components with Tailwind CSS.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'CodeCraftr' }],
  },
  twitter: {
    card:        'summary_large_image',
    title:       'CodeCraftr – Design to Code',
    description: 'Turn Figma files into React/Vue/Svelte components in minutes.',
    images:      ['/og.png'],
  },
  alternates: { canonical: BASE },
};

export const viewport: Viewport = {
  themeColor:    '#7c3aed',
  width:         'device-width',
  initialScale:  1,
  maximumScale:  5,
};

const jsonLd = {
  '@context':   'https://schema.org',
  '@type':      'SoftwareApplication',
  name:         'CodeCraftr',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web',
  description:  'AI-powered design-to-code platform',
  offers: {
    '@type':    'Offer',
    price:      '0',
    priceCurrency: 'USD',
  },
  url: BASE,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <Providers>
          {children}
          <AIBot />
          <Toaster
            theme="dark"
            position="bottom-left"
            toastOptions={{ className: 'glass border-zinc-700' }}
          />
        </Providers>
      </body>
    </html>
  );
}
