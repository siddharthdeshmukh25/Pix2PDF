import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'The terms that apply when you use the MultiWork tools and website.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className="wrap">
      <article className="prose">
        <h1>Terms of use</h1>
        <p className="updated">Last updated 3 December 2026</p>

        <h2>Using the service</h2>
        <p>
          MultiWork is provided free of charge for personal and commercial document work. You may use
          the output however you like, including in paid work, with no attribution required.
        </p>

        <h2>Your responsibilities</h2>
        <ul>
          <li>Only process documents you have the right to use.</li>
          <li>Do not attempt to disrupt the site, its advertising or other visitors.</li>
          <li>Keep your own backup of any important file before converting it.</li>
        </ul>

        <h2>No warranty</h2>
        <p>
          The tools are provided &ldquo;as is&rdquo;. PDF is a large and messy format, and while the
          tools are tested against common documents, we cannot guarantee that every file will convert
          exactly as expected. Check important output before relying on it.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          To the extent permitted by law, MultiWork is not liable for indirect or consequential losses
          arising from use of the site, including lost data or missed deadlines.
        </p>

        <h2>Advertising and third parties</h2>
        <p>
          The site displays advertising and links to third-party services. Those parties operate under
          their own terms, which apply when you interact with them.
        </p>

        <h2>Changes</h2>
        <p>
          Tools may be added, changed or removed as the site develops. Continued use after a change
          means you accept the updated terms.
        </p>
      </article>
    </div>
  );
}
