'use client';

import { useEffect } from 'react';

export default function ConsentMode() {
  useEffect(() => {
    // Google Consent Mode v2 defaults: denied until the user chooses.
    try {
      // @ts-ignore
      window.dataLayer = window.dataLayer || [];
      // @ts-ignore
      function gtag() {
        // @ts-ignore
        window.dataLayer.push(arguments);
      }
      // @ts-ignore
      window.gtag = window.gtag || gtag;
      // @ts-ignore
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
        functionality_storage: 'granted',
        security_storage: 'granted',
        wait_for_update: 500,
      });
    } catch {
      // ignore
    }
  }, []);

  return null;
}
