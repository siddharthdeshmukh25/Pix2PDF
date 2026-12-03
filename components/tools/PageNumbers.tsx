'use client';

import { useState } from 'react';

import PdfPicker from '@/components/PdfPicker';
import { Field, Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame, parsePages } from '@/lib/pdf';

const STEPS = ['Opening the PDF', 'Measuring the pages', 'Stamping the numbers', 'Saving the file'];

type Position = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

const POSITIONS: { value: Position; label: string }[] = [
  { value: 'bottom-center', label: 'Bottom centre' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'top-center', label: 'Top centre' },
  { value: 'top-right', label: 'Top right' },
  { value: 'top-left', label: 'Top left' },
];

export default function PageNumbers() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [position, setPosition] = useState<Position>('bottom-center');
  const [style, setStyle] = useState('number');
  const [fontSize, setFontSize] = useState('11');
  const [start, setStart] = useState('1');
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

  async function apply() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(4);

    try {
      const { StandardFonts, rgb } = await import('pdf-lib');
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

      const font = await doc.embedFont(StandardFonts.Helvetica);
      const size = Math.max(6, Math.min(48, Number(fontSize) || 11));
      const first = Math.max(0, Number(start) || 1);
      const margin = Math.max(18, size * 1.8);
      const color = rgb(0.32, 0.33, 0.36);

      targets.forEach((pageNumber, index) => {
        const page = doc.getPage(pageNumber - 1);
        const value = first + index;
        const label =
          style === 'page'
            ? `Page ${value}`
            : style === 'page-of'
              ? `Page ${value} of ${pageCount}`
              : style === 'of'
                ? `${value} / ${pageCount}`
                : String(value);

        const width = font.widthOfTextAtSize(label, size);
        const height = page.getHeight();
        const pageWidth = page.getWidth();
        const y = position.startsWith('top') ? height - margin : margin * 0.75;
        const x =
          position.endsWith('left')
            ? margin
            : position.endsWith('center')
              ? (pageWidth - width) / 2
              : pageWidth - margin - width;

        page.drawText(label, { x, y, size, font, color });
        setProgress(8 + Math.round(((index + 1) / targets.length) * 80));
      });
      await nextFrame();

      const bytes = await doc.save();
      setProgress(100);
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        name: `${baseName(file.name)}-numbered.pdf`,
        detail: `${targets.length} page${targets.length === 1 ? '' : 's'} numbered`,
      });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The page numbers could not be added.');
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
          <ResultPanel blob={result.blob} filename={result.name} detail={result.detail} onReset={reset} resetLabel="Number another" />
        ) : (
          <>
            <PdfPicker file={file} onFile={choose} onClear={() => { setFile(null); setTotal(null); }} />

            <div className="options">
              <Field label="Position">
                <select className="select" value={position} onChange={(event) => setPosition(event.target.value as Position)}>
                  {POSITIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Style">
                <select className="select" value={style} onChange={(event) => setStyle(event.target.value)}>
                  <option value="number">1</option>
                  <option value="page">Page 1</option>
                  <option value="of">1 / 10</option>
                  <option value="page-of">Page 1 of 10</option>
                </select>
              </Field>
              <Field label="First number">
                <input
                  className="input"
                  type="number"
                  min={0}
                  max={9999}
                  value={start}
                  onChange={(event) => setStart(event.target.value)}
                />
              </Field>
              <Field label="Font size">
                <input
                  className="input"
                  type="number"
                  min={6}
                  max={48}
                  value={fontSize}
                  onChange={(event) => setFontSize(event.target.value)}
                />
              </Field>
              <Field label={`Pages (optional${total ? `, 1–${total}` : ''})`}>
                <input
                  className="input"
                  placeholder="Empty = every page"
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
        <span className="hint">Numbers are real text — searchable and printable.</span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={apply} disabled={!file || busy}>
              {busy ? 'Numbering…' : 'Add page numbers'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal open={busy} title="Adding page numbers" subtitle={file?.name} percent={progress} steps={STEPS} />
    </>
  );
}
