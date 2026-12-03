'use client';

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { hasConsent } from '@/lib/consent';

export default function AnalyticsLoader() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const check = () => setConsented(hasConsent('analytics'));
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
  return <Analytics />;
}
