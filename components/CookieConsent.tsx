'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { readConsent, writeConsent, type ConsentPrefs } from '@/lib/consent';

function updateGtag(prefs: ConsentPrefs) {
  try {
    // @ts-ignore
    if (typeof window.gtag === 'function') {
      // @ts-ignore
      window.gtag('consent', 'update', {
        ad_storage: prefs.ads ? 'granted' : 'denied',
        ad_user_data: prefs.ads ? 'granted' : 'denied',
        ad_personalization: prefs.ads ? 'granted' : 'denied',
        analytics_storage: prefs.analytics ? 'granted' : 'denied',
      });
    }
  } catch {
    // ignore
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [prefs, setPrefs] = useState<ConsentPrefs>({ analytics: true, ads: true });

  useEffect(() => {
    const existing = readConsent();
    if (!existing) {
      setVisible(true);
    } else {
      setPrefs(existing);
      updateGtag(existing);
    }
  }, []);

  const acceptAll = () => {
    const next = { analytics: true, ads: true };
    writeConsent(next);
    setPrefs(next);
    updateGtag(next);
    setVisible(false);
    setCustomize(false);
  };

  const rejectAll = () => {
    const next = { analytics: false, ads: false };
    writeConsent(next);
    setPrefs(next);
    updateGtag(next);
    setVisible(false);
    setCustomize(false);
  };

  const saveCustom = () => {
    writeConsent(prefs);
    updateGtag(prefs);
    setVisible(false);
    setCustomize(false);
  };

  if (!visible) return null;

  return (
    <>
      <div
        role="dialog"
        aria-label="Cookie consent"
        style={{
          position: 'fixed',
          left: 12,
          right: 12,
          bottom: 12,
          zIndex: 60,
          maxWidth: 560,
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
          We use cookies for analytics and advertising (including Google AdSense). Choose what you
          allow. See our <Link href="/privacy">privacy policy</Link>.
        </p>
        {customize && (
          <div style={{ display: 'grid', gap: 8, padding: '8px 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
              />
              Analytics (Vercel Analytics)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={prefs.ads}
                onChange={(e) => setPrefs({ ...prefs, ads: e.target.checked })}
              />
              Advertising (Google AdSense, Monetag)
            </label>
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {!customize ? (
            <>
              <button type="button" className="btn btn-outline" onClick={rejectAll}>
                Reject all
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setCustomize(true)}>
                Customize
              </button>
              <button type="button" className="btn btn-primary" onClick={acceptAll}>
                Accept all
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setCustomize(false)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={saveCustom}>
                Save choices
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
