import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import ToolCard from '@/components/ToolCard';
import BannerAd from '@/components/BannerAd';
import AdSense from '@/components/AdSense';
import { SITE_NAME, SITE_URL, tools } from '@/lib/tools';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const faqs = [
  {
    q: 'Are my files uploaded anywhere?',
    a: 'No. Every tool on this site runs inside your browser using WebAssembly and the Canvas API. Your images and PDFs are read from your device, processed in memory and never sent to a server.',
  },
  {
    q: 'Is MultiWork really free?',
    a: 'Yes. There is no account, no trial and no watermark. The site is supported by display advertising, which is why you will see a banner on some pages.',
  },
  {
    q: 'Does it work on a phone?',
    a: 'Yes — the tools are built for touch. You can pick photos from the camera roll, reorder pages and download the result without leaving the browser. On Android and desktop Chrome you can also install MultiWork as an app.',
  },
  {
    q: 'What is the maximum file size?',
    a: 'It depends on your device memory rather than a server limit. Phones handle documents of a few hundred MB comfortably; very large scans may take longer to process.',
  },
  {
    q: 'Can I use the output commercially?',
    a: 'Yes. The documents you create are yours, with no watermark and no attribution requirement.',
  },
];

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo-512.png`,
      },
      {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
        description:
          'Free browser-based PDF tools: images to PDF, merge, split, rotate, page numbers, watermarks and PDF to images.',
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero">
        <div className="wrap hero-inner">
          <span className="eyebrow">Free · No account · No uploads</span>
          <h1>PDF work that never leaves your device.</h1>
          <p className="lead">
            Ten focused tools for the jobs people actually do: photos into a document, reports
            merged, chapters split, pages numbered. Everything runs in your browser, so nothing is
            uploaded and nothing is stored.
          </p>
          <div className="hero-actions">
            <Link href="/tools/images-to-pdf" className="btn btn-primary btn-lg">
              Convert images to PDF
            </Link>
            <Link href="/tools" className="btn btn-outline btn-lg">
              Browse all tools
            </Link>
          </div>
          <div className="hero-meta">
            <span>
              <Icon name="check" size={14} style={{ color: 'var(--ok)' }} /> No sign-up
            </span>
            <span>
              <Icon name="check" size={14} style={{ color: 'var(--ok)' }} /> No watermarks
            </span>
            <span>
              <Icon name="check" size={14} style={{ color: 'var(--ok)' }} /> Works on mobile
            </span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Tools</h2>
              <p>Each tool has its own page, so you only load what you came for.</p>
            </div>
            <Link href="/tools" className="btn btn-outline">
              View all
            </Link>
          </div>
          <div className="tool-grid">
            {tools.map((tool) => (
              <ToolCard tool={tool} key={tool.slug} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <BannerAd slot="home" />
          <AdSense slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME || ''} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>How it works</h2>
              <p>Three steps, no account, no upload bar.</p>
            </div>
          </div>
          <div className="steps">
            <div className="step">
              <span className="num">01</span>
              <h3>Choose a tool</h3>
              <p>Open the page for the job you need — each one does a single thing properly.</p>
            </div>
            <div className="step">
              <span className="num">02</span>
              <h3>Add your files</h3>
              <p>Drag them in or pick them from your phone. They stay on your device the whole time.</p>
            </div>
            <div className="step">
              <span className="num">03</span>
              <h3>Download the result</h3>
              <p>The finished file is created in your browser and saved straight to your downloads.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap trust">
          <div>
            <h2>Your files stay yours. That is the whole architecture.</h2>
            <ul>
              <li>
                <Icon name="check" size={15} strokeWidth={2.2} />
                Nothing is uploaded, so nothing can leak from a server we do not run.
              </li>
              <li>
                <Icon name="check" size={15} strokeWidth={2.2} />
                Close the tab and the file is gone from memory — there is no copy anywhere else.
              </li>
              <li>
                <Icon name="check" size={15} strokeWidth={2.2} />
                No account, no email, no tracking of which documents you open.
              </li>
            </ul>
          </div>
          <div>
            <div className="panel-note">
              <div className="big">0 bytes</div>
              <p>Uploaded to a server when you convert a document.</p>
            </div>
            <div className="panel-note">
              <div className="big">{tools.length}</div>
              <p>Tools, each on its own page with its own instructions and answers.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Questions people ask</h2>
              <p>Short answers to the things that matter before you hand over a document.</p>
            </div>
          </div>
          <div className="faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
