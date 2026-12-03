import type { Metadata, Viewport } from 'next';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ServiceWorker from '@/components/ServiceWorker';
import CookieConsent from '@/components/CookieConsent';
import AnalyticsLoader from '@/components/AnalyticsLoader';
import ConsentMode from '@/components/ConsentMode';
import Script from 'next/script';

const SITE = 'https://www.multiwork.in';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: 'MultiWork — Free PDF Tools That Run in Your Browser',
    template: '%s | MultiWork',
  },
  description:
    'Free online PDF tools: convert images to PDF, merge, split, rotate, extract pages, add page numbers or watermarks, and export PDF pages as images. Everything runs in your browser.',
  keywords: [
    'pdf tools',
    'image to pdf',
    'jpg to pdf',
    'merge pdf',
    'split pdf',
    'rotate pdf',
    'free pdf converter',
    'pdf editor online',
  ],
  applicationName: 'MultiWork',
  authors: [{ name: 'MultiWork' }],
  manifest: '/manifest.webmanifest',
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: '/logo-512.png', sizes: '512x512', type: 'image/png' }],
    apple: [{ url: '/logo-512.png', sizes: '512x512' }],
  },
  openGraph: {
    type: 'website',
    url: SITE,
    siteName: 'MultiWork',
    title: 'MultiWork — Free PDF Tools That Run in Your Browser',
    description:
      'Convert, merge, split and tidy up PDFs for free. No uploads, no sign-up, no watermarks — the files never leave your device.',

  },
  twitter: {
    card: 'summary_large_image',
    title: 'MultiWork — Free PDF Tools That Run in Your Browser',
    description: 'Images to PDF, merge, split, rotate and more. Free, private and instant.',
  },
  other: {
    monetag: '527af25891ada7b35123c65f85ce15cc',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4338ca',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <ServiceWorker />
        <ConsentMode />
        <CookieConsent />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7174268794296112"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <AnalyticsLoader />
      </body>
    </html>
  );
}
