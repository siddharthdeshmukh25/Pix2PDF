'use client';

import { useState } from 'react';
import PdfPicker from '@/components/PdfPicker';
import { Field, Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame, parsePages } from '@/lib/pdf';

const STEPS = ['Opening the PDF', 'Reading page orientation', 'Rotating pages', 'Saving the file'];

export default function RotatePdf() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [angle, setAngle] = useState('90');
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

  async function rotate() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(4);

    try {
      const doc = await loadPdf(file);
      const pageCount = doc.getPageCount();
      setTotal(pageCount);

      let targets: number[];
      if (pageInput.trim()) {
        const parsed = parsePages(pageInput, pageCount);
        if (parsed.error) throw new Error(parsed.error);
        targets = parsed.pages;
      } else {
        targets = Array.from({ length: pageCount }, (_, index) => index + 1);
      }

      const { degrees } = await import('pdf-lib');
      targets.forEach((pageNumber, index) => {
        const page = doc.getPage(pageNumber - 1);
        const current = page.getRotation().angle;
        page.setRotation(degrees(((current + Number(angle)) % 360 + 360) % 360));
        setProgress(8 + Math.round(((index + 1) / targets.length) * 80));
      });
      await nextFrame();

      const bytes = await doc.save();
      setProgress(100);
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        name: `${baseName(file.name)}-rotated.pdf`,
        detail: `${targets.length} page${targets.length === 1 ? '' : 's'} turned ${angle}°`,
      });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The pages could not be rotated.');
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
          <ResultPanel blob={result.blob} filename={result.name} detail={result.detail} onReset={reset} resetLabel="Rotate another" />
        ) : (
          <>
            <PdfPicker file={file} onFile={choose} onClear={() => { setFile(null); setTotal(null); }} />

            <div className="options">
              <Field label="Angle">
                <select className="select" value={angle} onChange={(event) => setAngle(event.target.value)}>
                  <option value="90">90° clockwise</option>
                  <option value="180">180° upside down</option>
                  <option value="270">90° anticlockwise</option>
                </select>
              </Field>
              <Field label={`Pages (optional${total ? `, 1–${total}` : ''})`}>
                <input
                  className="input"
                  placeholder="Leave empty for all pages"
                  value={pageInput}
                  onChange={(event) => setPageInput(event.target.value)}
                />
              </Field>
            </div>
            {error && <Notice>{error}</Notice>}
          </>
        )}
      </div>

      <div className="workspace-foot">
        <span className="hint">Rotation is stored on the page, so quality never changes.</span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={rotate} disabled={!file || busy}>
              {busy ? 'Rotating…' : 'Rotate PDF'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal open={busy} title="Rotating pages" subtitle={file?.name} percent={progress} steps={STEPS} />
    </>
  );
}
