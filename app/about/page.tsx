import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About MultiWork',
  description:
    'Why MultiWork exists: a small set of PDF tools that run inside your browser, without accounts, uploads or watermarks.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="wrap">
      <article className="prose">
        <h1>About MultiWork</h1>
        <p className="updated">Last updated 3 December 2026</p>

        <p>
          MultiWork began as a single page that turned photos into a PDF. It stayed useful because of
          one decision: the conversion happens in the browser, so there is no upload bar, no queue
          and no copy of your document sitting on someone else&apos;s disk.
        </p>

        <p>
          The site has grown into a small toolkit around that idea. Every tool does one job — merge,
          split, rotate, number pages, add a watermark, export pages as images — and each has its own
          page so you can read exactly what it does before you use it.
        </p>

        <h2>What we deliberately do not do</h2>
        <ul>
          <li>No accounts, sign-ups or email walls.</li>
          <li>No watermarks on anything you create.</li>
          <li>No files sent to a server, which also means no file retention policy to worry about.</li>
          <li>No tools we cannot make work reliably in a browser.</li>
        </ul>

        <h2>How the site is funded</h2>
        <p>
          MultiWork is supported by display advertising. Ads are placed in fixed banner slots on the
          page and never on the buttons you use, so nothing interrupts a conversion or opens a window
          you did not ask for.
        </p>

        <h2>Get in touch</h2>
        <p>
          Bugs, missing tools and awkward edge cases are all worth reporting —{' '}
          <Link href="/contact">send a message</Link> and it will be read.
        </p>
      </article>
    </div>
  );
}
