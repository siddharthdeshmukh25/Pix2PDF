import type { Metadata } from 'next';
import type { ComponentType } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import ToolCard from '@/components/ToolCard';
import BannerAd from '@/components/BannerAd';
import AdSense from '@/components/AdSense';
import { SITE_NAME, SITE_URL, relatedTools, toolBySlug, tools } from '@/lib/tools';

import ImagesToPdf from '@/components/tools/ImagesToPdf';
import JpgToPdf from '@/components/tools/JpgToPdf';
import MergePdf from '@/components/tools/MergePdf';
import SplitPdf from '@/components/tools/SplitPdf';
import ExtractPages from '@/components/tools/ExtractPages';
import RemovePages from '@/components/tools/RemovePages';
import RotatePdf from '@/components/tools/RotatePdf';
import PageNumbers from '@/components/tools/PageNumbers';
import Watermark from '@/components/tools/Watermark';
import PdfToImages from '@/components/tools/PdfToImages';

const components: Record<string, ComponentType> = {
  'images-to-pdf': ImagesToPdf,
  'jpg-to-pdf': JpgToPdf,
  'merge-pdf': MergePdf,
  'split-pdf': SplitPdf,
  'extract-pages': ExtractPages,
  'remove-pages': RemovePages,
  'rotate-pdf': RotatePdf,
  'page-numbers': PageNumbers,
  watermark: Watermark,
  'pdf-to-images': PdfToImages,
};

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolBySlug(slug);
  if (!tool) return { title: 'Tool not found' };

  return {
    title: tool.title,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/tools/${tool.slug}`,
      siteName: SITE_NAME,
      title: tool.title,
      description: tool.description,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${tool.name} — ${SITE_NAME}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.title,
      description: tool.description,
      images: ['/opengraph-image'],
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = toolBySlug(slug);
  const Component = components[slug];
  if (!tool || !Component) notFound();

  const related = relatedTools(tool.slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
          {
            '@type': 'ListItem',
            position: 3,
            name: tool.name,
            item: `${SITE_URL}/tools/${tool.slug}`,
          },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        name: `${tool.name} — ${SITE_NAME}`,
        url: `${SITE_URL}/tools/${tool.slug}`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        description: tool.description,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: tool.keywords,
      },
      {
        '@type': 'HowTo',
        name: `How to use ${tool.name}`,
        step: tool.steps.map((step, index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          text: step,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: tool.faq.map((item) => ({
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

      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/tools">Tools</Link>
          <span>/</span>
          <span>{tool.name}</span>
        </nav>

        <div className="tool-page">
          <header className="tool-head">
            <h1>{tool.heading}</h1>
            <p>{tool.intro}</p>
          </header>

          <div className="workspace">
            <Component />
          </div>

          <p
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              marginTop: 14,
              fontSize: 13,
              color: 'var(--ink-3)',
            }}
          >
            <Icon name="lock" size={14} />
            Processed on your device. No upload, no account, no watermark.
          </p>

          <div style={{ marginTop: 38 }}>
            <BannerAd slot={`tool-${tool.slug}`} />
          <AdSense slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT || ''} />
          </div>

          <section style={{ marginTop: 44, maxWidth: 760 }}>
            <h2 style={{ fontSize: 21 }}>How to use it</h2>
            <div className="steps" style={{ marginTop: 18 }}>
              {tool.steps.map((step, index) => (
                <div className="step" key={step}>
                  <span className="num">{String(index + 1).padStart(2, '0')}</span>
                  <p style={{ marginTop: 8, fontSize: 14.4 }}>{step}</p>
                </div>
              ))}
            </div>
          </section>

          <section style={{ marginTop: 44, maxWidth: 760 }}>
            <h2 style={{ fontSize: 21 }}>Common questions</h2>
            <div className="faq" style={{ marginTop: 6 }}>
              {tool.faq.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section style={{ marginTop: 46 }}>
            <div className="section-head">
              <div>
                <h2 style={{ fontSize: 21 }}>Other tools</h2>
                <p>Most people need more than one of these.</p>
              </div>
              <Link href="/tools" className="btn btn-outline">
                All tools
              </Link>
            </div>
            <div className="tool-grid">
              {related.map((item) => (
                <ToolCard tool={item} key={item.slug} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
