import Link from 'next/link';
import Icon from './Icon';
import type { Tool } from '@/lib/tools';

export default function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link href={`/tools/${tool.slug}`} className="tool-card">
      <span className="tool-icon">
        <Icon name={tool.icon} size={19} />
      </span>
      <div>
        <h3>{tool.name}</h3>
        <p>{tool.short}</p>
      </div>
      <span className="arrow">
        <Icon name="arrow" size={15} />
      </span>
    </Link>
  );
}
