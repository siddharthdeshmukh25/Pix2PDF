import { ImageResponse } from 'next/og';
import { toolBySlug, SITE_NAME } from '@/lib/tools';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = toolBySlug(slug);
  const title = tool ? tool.name : 'PDF Tools';
  const description = tool ? tool.short : 'Free PDF tools that run in your browser.';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#fbfaf7',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#4338ca',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 20, height: 26, borderRadius: 4, background: '#ffffff' }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: '#14161a', letterSpacing: -1 }}>
            {SITE_NAME}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 74,
              fontWeight: 700,
              color: '#14161a',
              lineHeight: 1.08,
              letterSpacing: -3,
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: 24, fontSize: 30, color: '#4b5058', lineHeight: 1.35, maxWidth: 1000 }}>
            {description}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {['Free', 'No uploads', 'No watermark'].map((label) => (
              <div
                key={label}
                style={{
                  border: '1px solid #d5d1c8',
                  borderRadius: 999,
                  padding: '10px 22px',
                  fontSize: 24,
                  color: '#14161a',
                  background: '#ffffff',
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 26, color: '#71767f' }}>www.multiwork.in</div>
        </div>
      </div>
    ),
    size,
  );
}
