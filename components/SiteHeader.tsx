'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Icon from './Icon';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export default function SiteHeader() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    if (window.matchMedia('(display-mode: standalone)').matches) setStandalone(true);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') setStandalone(true);
    setPromptEvent(null);
  }

  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="MultiWork home">
          <span className="brand-mark">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 3h8l4 4v14H6z" fill="currentColor" opacity="0.95" />
              <path d="M9 12h6M9 16h4" stroke="#4338ca" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          MultiWork
        </Link>

        <nav className="nav" aria-label="Main">
          <Link href="/tools">All tools</Link>
          <Link href="/tools/images-to-pdf">Images to PDF</Link>
          <Link href="/tools/merge-pdf">Merge PDF</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        <div className="header-actions">
          {!standalone && promptEvent && (
            <button type="button" className="btn btn-ghost" onClick={install}>
              Install app
            </button>
          )}
          <Link href="/tools" className="btn btn-primary">
            All tools
            <Icon name="arrow" size={15} />
          </Link>
        </div>
      </div>
    </header>
  );
}
