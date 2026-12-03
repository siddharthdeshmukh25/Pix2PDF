'use client';

import { useEffect } from 'react';

const CLIENT = 'ca-pub-7174268794296112';

type Props = {
  slot: string;
  format?: string;
  responsive?: boolean;
  style?: React.CSSProperties;
};

export default function AdSense({ slot, format = 'auto', responsive = true, style }: Props) {
  useEffect(() => {
    if (!slot) return;
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore duplicate pushes
    }
  }, [slot]);

  if (!slot) return null;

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
