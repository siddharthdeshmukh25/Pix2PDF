'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import PdfPicker from '@/components/PdfPicker';
import { Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame, parsePages } from '@/lib/pdf';

const STEPS = ['Opening the PDF', 'Picking the pages', 'Copying them across', 'Saving the new file'];

export default function ExtractPages() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [pageInput, setPageInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; name: string; detail: string } | null>(null);

  async function choose(picked: File) {
    setFile(picked);
    setResult(null);
    setError('');
    setTotal(null);
    try {
      const doc = await loadPdf(picked);
      setTotal(doc.getPageCount());
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'That PDF could not be opened.');
    }
  }

  async function extract() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(4);

    try {
      const source = await loadPdf(file);
      const pageCount = source.getPageCount();
      setTotal(pageCount);
      const { pages, error: pageError } = parsePages(pageInput, pageCount);
      if (pageError) throw new Error(pageError);

      const { PDFDocument } = await import('pdf-lib');
      const target = await PDFDocument.create();
      const copied = await target.copyPages(source, pages.map((page) => page - 1));
      copied.forEach((page) => {
        target.addPage(page);
        setProgress((value) => Math.min(92, value + Math.round(80 / pages.length)));
      });
      await nextFrame();

      const bytes = await target.save();
      setProgress(100);
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        name: `${baseName(file.name)}-extracted.pdf`,
        detail: `${pages.length} page${pages.length === 1 ? '' : 's'} from ${pageCount}`,
      });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The pages could not be extracted.');
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setTotal(null);
    setPageInput('');
    setResult(null);
    setError('');
    setProgress(0);
  }

  return (
    <>
      <div className="workspace-body">
        {result ? (
          <ResultPanel blob={result.blob} filename={result.name} detail={result.detail} onReset={reset} resetLabel="Extract more" />
        ) : (
          <>
            <PdfPicker file={file} onFile={choose} onClear={() => { setFile(null); setTotal(null); }} />

            <div className="options">
              <div className="field">
                <label htmlFor="extract-pages">
                  Pages to keep {total ? `(1–${total})` : ''}
                </label>
                <input
                  id="extract-pages"
                  className="input"
                  placeholder="2, 4-6"
                  value={pageInput}
                  onChange={(event) => setPageInput(event.target.value)}
                />
              </div>
            </div>
            {error && <Notice>{error}</Notice>}
          </>
        )}
      </div>

      <div className="workspace-foot">
        <span className="hint">
          {total ? `This document has ${total} page${total === 1 ? '' : 's'}.` : 'Pages come out in the order you type them.'}
        </span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={extract} disabled={!file || !pageInput.trim() || busy}>
              {busy ? 'Extracting…' : 'Extract pages'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal open={busy} title="Extracting pages" subtitle={file?.name} percent={progress} steps={STEPS} />
    </>
  );
}
