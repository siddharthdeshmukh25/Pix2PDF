import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How MultiWork handles your documents, what is stored in your browser, and what advertising partners may collect.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="wrap">
      <article className="prose">
        <h1>Privacy policy</h1>
        <p className="updated">Last updated 3 December 2026</p>

        <h2>Your documents</h2>
        <p>
          Files you open in any MultiWork tool are read directly from your device and processed in the
          browser tab. They are not transmitted to our servers, and we have no way to access them.
          When you close or reload the page, the file is released from memory.
        </p>

        <h2>What we store</h2>
        <p>
          There is no account system, so we do not store names, email addresses or document
          histories. The site may keep small preferences in your browser&apos;s local storage, and a
          service worker is registered so the site can be installed as an app. Both stay on your
          device and can be removed by clearing site data.
        </p>

        <h2>Advertising</h2>
        <p>
          Display ads keep the site free. We use third-party advertising networks, including Google
          AdSense, which may use cookies and similar technologies (including the DoubleClick cookie)
          to serve and measure ads based on your visits to this and other sites. These cookies are
          set by our advertising partners, not by MultiWork.
        </p>
        <p>
          You can opt out of personalised advertising by Google at{' '}
          <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
            google.com/settings/ads
          </a>{' '}
          and learn more in Google&apos;s privacy policy. Ads appear only in fixed banner slots; they
          are never attached to the buttons you use to convert a file.
        </p>

        <h2>Contact messages</h2>
        <p>
          If you use the contact form, the name, email address and message you type are sent by email
          so the message can be answered. They are not added to a marketing list. Messages are
          rate-limited and deleted once handled.
        </p>

        <h2>Your choices</h2>
        <ul>
          <li>Block or clear cookies in your browser settings.</li>
          <li>Use a private window if you prefer no local storage to persist.</li>
          <li>Unregister the service worker by clearing site data for this domain.</li>
        </ul>

        <h2>Children</h2>
        <p>The site is a general-purpose utility and is not directed at children under 13.</p>

        <h2>Changes</h2>
        <p>
          If this policy changes, the date at the top of the page will change with it. Material
          changes will be described on this page rather than applied silently.
        </p>
      </article>
    </div>
  );
}
