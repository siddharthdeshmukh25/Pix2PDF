import type { Metadata } from 'next';
import ContactForm from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Report a bug, request a PDF tool or ask a question about how MultiWork handles your files.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div className="wrap">
      <div className="contact-grid">
        <div>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 36px)' }}>Contact</h1>
          <p style={{ marginTop: 12, color: 'var(--ink-2)', fontSize: 16 }}>
            Found a file that will not convert? Want a tool that is missing? Describe what happened
            and, if it is a bug, which browser and device you were using.
          </p>
          <ContactForm />
        </div>

        <aside
          style={{
            border: '1px solid var(--line)',
            borderRadius: 12,
            background: 'var(--surface)',
            padding: 22,
          }}
        >
          <h2 style={{ fontSize: 16 }}>Before you write</h2>
          <ul
            style={{
              margin: '12px 0 0',
              paddingLeft: 18,
              color: 'var(--ink-2)',
              fontSize: 14,
              display: 'grid',
              gap: 8,
            }}
          >
            <li>Password-protected PDFs cannot be opened in the browser.</li>
            <li>Files over a few hundred MB may exhaust memory on older phones.</li>
            <li>Try Chrome, Edge, Firefox or Safari — all current versions are supported.</li>
          </ul>
          <p style={{ marginTop: 16, fontSize: 13, color: 'var(--ink-3)' }}>
            Replies usually take a day or two. No marketing email, ever.
          </p>
        </aside>
      </div>
    </div>
  );
}
