'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import PdfPicker from '@/components/PdfPicker';
import { Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame, parsePages } from '@/lib/pdf';

const STEPS = ['Opening the PDF', 'Finding the pages', 'Removing them', 'Saving the clean copy'];

export default function RemovePages() {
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

  async function remove() {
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

      const removing = new Set(pages);
      const keep = Array.from({ length: pageCount }, (_, index) => index).filter(
        (index) => !removing.has(index + 1),
      );
      if (keep.length === 0) {
        throw new Error('A PDF needs at least one page — leave one page in place.');
      }

      const { PDFDocument } = await import('pdf-lib');
      const target = await PDFDocument.create();
      const copied = await target.copyPages(source, keep);
      copied.forEach((page) => target.addPage(page));
      setProgress(86);
      await nextFrame();

      const bytes = await target.save();
      setProgress(100);
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        name: `${baseName(file.name)}-cleaned.pdf`,
        detail: `${pages.length} removed · ${keep.length} page${keep.length === 1 ? '' : 's'} left`,
      });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The pages could not be removed.');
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
          <ResultPanel blob={result.blob} filename={result.name} detail={result.detail} onReset={reset} resetLabel="Remove more" />
        ) : (
          <>
            <PdfPicker file={file} onFile={choose} onClear={() => { setFile(null); setTotal(null); }} />

            <div className="options">
              <div className="field">
                <label htmlFor="remove-pages">Pages to delete {total ? `(1–${total})` : ''}</label>
                <input
                  id="remove-pages"
                  className="input"
                  placeholder="1, 4-5"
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
          {total ? `This document has ${total} page${total === 1 ? '' : 's'}.` : 'Everything you do not delete stays as it is.'}
        </span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={remove} disabled={!file || !pageInput.trim() || busy}>
              {busy ? 'Removing…' : 'Remove pages'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal open={busy} title="Removing pages" subtitle={file?.name} percent={progress} steps={STEPS} />
    </>
  );
}
