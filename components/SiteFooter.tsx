import Link from 'next/link';
import { tools } from '@/lib/tools';

export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-about">
            <span className="brand">
              <span className="brand-mark">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 3h8l4 4v14H6z" fill="currentColor" opacity="0.95" />
                  <path d="M9 12h6M9 16h4" stroke="#4338ca" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
              MultiWork
            </span>
            <p>
              Small, focused PDF tools that run inside your browser. Nothing is uploaded, nothing is
              stored, and there is no account to create.
            </p>
          </div>

          <div>
            <h3>Tools</h3>
            <ul>
              {tools.slice(0, 5).map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`}>{tool.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>More tools</h3>
            <ul>
              {tools.slice(5).map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`}>{tool.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Site</h3>
            <ul>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/contact">Contact</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy policy</Link>
              </li>
              <li>
                <Link href="/terms">Terms of use</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} MultiWork. All rights reserved.</span>
          <span>Built for phones and desktops, in English.</span>
        </div>
      </div>
    </footer>
  );
}
