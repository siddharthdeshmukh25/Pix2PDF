'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const KEY = 'mw_consent';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) !== '1') setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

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
        We use cookies and similar technologies for analytics and advertising, including Google
        AdSense. By clicking &ldquo;Accept&rdquo; you agree to their use. See our{' '}
        <Link href="/privacy">privacy policy</Link> for details.
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            try {
              localStorage.setItem(KEY, '0');
            } catch {}
            setVisible(false);
          }}
        >
          Decline
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            try {
              localStorage.setItem(KEY, '1');
            } catch {}
            setVisible(false);
            window.dispatchEvent(new Event('mw-consent'));
          }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
