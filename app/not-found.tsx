import Link from 'next/link';
import { tools } from '@/lib/tools';

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="prose">
        <h1>That page does not exist</h1>
        <p>
          The link may be out of date, or the tool may have been renamed. Everything the site offers
          is listed on the tools page.
        </p>
        <p style={{ marginTop: 18 }}>
          <Link href="/tools" className="btn btn-primary">
            Browse all tools
          </Link>
        </p>
        <h2>Popular tools</h2>
        <ul>
          {tools.slice(0, 4).map((tool) => (
            <li key={tool.slug}>
              <Link href={`/tools/${tool.slug}`}>{tool.name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
