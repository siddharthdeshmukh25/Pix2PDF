'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import Icon from '@/components/Icon';
import { Dropzone, Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, formatBytes, loadPdf, nextFrame } from '@/lib/pdf';

const STEPS = ['Opening the PDFs', 'Copying pages', 'Joining the documents', 'Saving the file'];

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; name: string; pages: number } | null>(null);

  function addFiles(incoming: File[]) {
    const pdfs = incoming.filter(
      (file) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'),
    );
    if (pdfs.length === 0) {
      setError('Please choose PDF files.');
      return;
    }
    setError('');
    setResult(null);
    setFiles((previous) => [...previous, ...pdfs]);
  }

  function move(index: number, direction: -1 | 1) {
    setFiles((previous) => {
      const target = index + direction;
      if (target < 0 || target >= previous.length) return previous;
      const copy = [...previous];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  async function merge() {
    if (files.length < 2 || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(3);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const merged = await PDFDocument.create();
      let pageCount = 0;

      for (let index = 0; index < files.length; index += 1) {
        const source = await loadPdf(files[index]);
        const copied = await merged.copyPages(source, source.getPageIndices());
        copied.forEach((page) => merged.addPage(page));
        pageCount += copied.length;
        setProgress(5 + Math.round(((index + 1) / files.length) * 80));
        await nextFrame();
      }

      setProgress(92);
      const bytes = await merged.save();
      setProgress(100);
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        name: `${baseName(files[0].name)}-merged.pdf`,
        pages: pageCount,
      });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The PDFs could not be merged.');
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFiles([]);
    setResult(null);
    setError('');
    setProgress(0);
  }

  return (
    <>
      <div className="workspace-body">
        {result ? (
          <ResultPanel
            blob={result.blob}
            filename={result.name}
            detail={`${result.pages} pages · ${files.length} files merged`}
            onReset={reset}
          />
        ) : (
          <>
            {files.length === 0 ? (
              <Dropzone
                accept="application/pdf"
                onFiles={addFiles}
                title="Select PDF files or drop them here"
                hint="Add two or more · they merge in the order shown"
              />
            ) : (
              <>
                <ul className="file-list">
                  {files.map((file, index) => (
                    <li className="file-row" key={`${file.name}-${file.size}-${index}`}>
                      <span
                        className="thumb"
                        style={{ display: 'grid', placeItems: 'center', color: 'var(--brand)' }}
                      >
                        <Icon name="merge" size={16} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div className="file-name">{file.name}</div>
                        <div className="file-meta">
                          Position {index + 1} · {formatBytes(file.size)}
                        </div>
                      </div>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Move up"
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <Icon name="chevron" size={15} className="flip-up" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Move down"
                          disabled={index === files.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <Icon name="chevron" size={15} className="flip-down" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label="Remove file"
                          onClick={() => setFiles((previous) => previous.filter((_, i) => i !== index))}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 10 }}>
                  <Dropzone compact accept="application/pdf" onFiles={addFiles} title="Add another PDF" hint="" />
                </div>
              </>
            )}
            {files.length === 1 && (
              <Notice tone="info">Add at least one more PDF — merging needs two files.</Notice>
            )}
            {error && <Notice>{error}</Notice>}
          </>
        )}
      </div>

      <div className="workspace-foot">
        <span className="hint">
          {files.length === 0 ? 'Pages keep their original size and quality.' : `${files.length} files added`}
        </span>
        <div className="actions">
          {files.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={merge} disabled={files.length < 2 || busy}>
            {busy ? 'Merging…' : 'Merge PDF'}
          </button>
        </div>
      </div>

      <ProcessingModal
        open={busy}
        title="Merging your PDFs"
        subtitle={`${files.length} documents`}
        percent={progress}
        steps={STEPS}
      />
    </>
  );
}
