export type ConsentPrefs = { analytics: boolean; ads: boolean };

const KEY = 'mw_consent';

export function readConsent(): ConsentPrefs | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === '1') return { analytics: true, ads: true };
    if (raw === '0') return { analytics: false, ads: false };
    if (raw) {
      const parsed = JSON.parse(raw);
      return { analytics: !!parsed?.analytics, ads: !!parsed?.ads };
    }
  } catch {
    // ignore
  }
  return null;
}

export function writeConsent(prefs: ConsentPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
  try {
    window.dispatchEvent(new CustomEvent('mw-consent', { detail: prefs }));
  } catch {
    // ignore
  }
}

export function hasConsent(category: 'analytics' | 'ads'): boolean {
  if (category === 'analytics') return true;
  const prefs = readConsent();
  return !!prefs && prefs.ads;
}
