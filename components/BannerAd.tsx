'use client';

import { useEffect, useRef } from 'react';

/**
 * Banner-only ad slot.
 *
 * The zone id comes from NEXT_PUBLIC_BANNER_ZONE. It must be a Monetag
 * "In-Page Push"/banner zone — pop, interstitial, vignette and OnClick
 * formats are deliberately not loaded anywhere on the site, so clicking a
 * button can never open an ad.
 *
 * The tag is injected only when the slot scrolls near the viewport, which
 * keeps it off the critical path and stops it from firing on page load.
 */
const ZONE = process.env.NEXT_PUBLIC_BANNER_ZONE || '';

export default function BannerAd({ slot }: { slot: string }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ZONE || !holder.current) return;
    const element = holder.current;
    let loaded = false;

    const tryLoad = () => {
      try {
        if (localStorage.getItem('mw_consent') !== '1') return false;
      } catch {
        return false;
      }
      if (loaded) return true;
      loaded = true;
      observer.disconnect();
      const tag = document.createElement('script');
      tag.src = 'https://quge5.com/88/tag.min.js';
      tag.async = true;
      tag.setAttribute('data-zone', ZONE);
      tag.setAttribute('data-cfasync', 'false');
      element.appendChild(tag);
      return true;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (loaded || !entries.some((entry) => entry.isIntersecting)) return;
        if (!tryLoad()) return;
      },
      { rootMargin: '250px' },
    );

    observer.observe(element);

    const consentHandler = () => {
      if (tryLoad()) observer.disconnect();
    };
    window.addEventListener('mw-consent', consentHandler);
    window.addEventListener('storage', consentHandler);

    return () => {
      observer.disconnect();
      window.removeEventListener('mw-consent', consentHandler);
      window.removeEventListener('storage', consentHandler);
    };
  }, []);

  return (
    <aside className={`ad-slot${ZONE ? '' : ' is-empty'}`} data-slot={slot} aria-label="Advertisement">
      {ZONE && <span className="ad-label">Advertisement</span>}
      <div className="ad-body" ref={holder} />
    </aside>
  );
}
