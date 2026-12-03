'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { writeConsent, type ConsentPrefs } from '@/lib/consent';

function updateGtag(prefs: ConsentPrefs) {
  try {
    // @ts-ignore
    if (typeof window.gtag === 'function') {
      // @ts-ignore
      window.gtag('consent', 'update', {
        ad_storage: prefs.ads ? 'granted' : 'denied',
        ad_user_data: prefs.ads ? 'granted' : 'denied',
        ad_personalization: prefs.ads ? 'granted' : 'denied',
        analytics_storage: 'granted',
      });
    }
  } catch {
    // ignore
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('mw_consent');
      if (!raw) setVisible(true);
      else updateGtag({ analytics: true, ads: raw === '1' || raw.includes('"ads":true') });
    } catch {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    writeConsent({ analytics: true, ads: true });
    updateGtag({ analytics: true, ads: true });
    setVisible(false);
  };

  const reject = () => {
    writeConsent({ analytics: true, ads: false });
    updateGtag({ analytics: true, ads: false });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        left: 12,
        right: 12,
        bottom: 12,
        zIndex: 60,
        maxWidth: 520,
        margin: '0 auto',
        border: '1px solid var(--line)',
        borderRadius: 12,
        background: 'var(--surface)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.5 }}>
        We use ads and cookies to show relevant ads. You can accept or reject ads.{' '}
        <Link href="/privacy">Privacy policy</Link>.
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-outline" onClick={reject}>
          Reject ads
        </button>
        <button type="button" className="btn btn-primary" onClick={accept}>
          Accept
        </button>
      </div>
    </div>
  );
}
