'use client';

import Icon from './Icon';
import { Dropzone } from './ToolKit';
import { formatBytes } from '@/lib/pdf';

export default function PdfPicker({
  file,
  onFile,
  onClear,
  accept = 'application/pdf',
}: {
  file: File | null;
  onFile: (file: File) => void;
  onClear: () => void;
  accept?: string;
}) {
  if (!file) {
    return (
      <Dropzone
        accept={accept}
        multiple={false}
        onFiles={(files) => files[0] && onFile(files[0])}
        title="Select a PDF or drop it here"
        hint="PDF files of any size your device can handle"
      />
    );
  }

  return (
    <ul className="file-list">
      <li className="file-row">
        <span
          className="thumb"
          style={{ display: 'grid', placeItems: 'center', color: 'var(--brand)' }}
        >
          <Icon name="pdf-images" size={17} />
        </span>
        <div style={{ minWidth: 0 }}>
          <div className="file-name">{file.name}</div>
          <div className="file-meta">{formatBytes(file.size)}</div>
        </div>
        <div className="row-actions">
          <button type="button" className="icon-btn danger" aria-label="Remove file" onClick={onClear}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </li>
    </ul>
  );
}
