'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

const CLIENT = 'ca-pub-7174268794296112';

export default function AdSenseLoader() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const check = () => {
      try {
        if (localStorage.getItem('mw_consent') === '1') setConsented(true);
      } catch {
        // ignore
      }
    };
    check();
    const handler = () => check();
    window.addEventListener('mw-consent', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('mw-consent', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  if (!consented) return null;

  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
