'use client';

import { useEffect, useState } from 'react';

const CLIENT = 'ca-pub-7174268794296112';

type Props = {
  slot: string;
  format?: string;
  responsive?: boolean;
  style?: React.CSSProperties;
};

export default function AdSense({ slot, format = 'auto', responsive = true, style }: Props) {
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

  useEffect(() => {
    if (!consented || !slot) return;
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore duplicate pushes
    }
  }, [consented, slot]);

  if (!consented || !slot) return null;

  return (
    <ins
      className="adsbygoogle"
      style={{ display: 'block', ...style }}
      data-ad-client={CLIENT}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive ? 'true' : 'false'}
    />
  );
}
