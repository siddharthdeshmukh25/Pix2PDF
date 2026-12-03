'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import PdfPicker from '@/components/PdfPicker';
import { Field, Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame, parsePages } from '@/lib/pdf';

const STEPS = ['Opening the PDF', 'Preparing the text', 'Placing the watermark', 'Saving the file'];

function hexToRgb(hex: string, rgb: (r: number, g: number, b: number) => any) {
  const clean = hex.replace('#', '');
  const value = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const number = Number.parseInt(value || '999999', 16);
  return rgb(
    ((number >> 16) & 255) / 255,
    ((number >> 8) & 255) / 255,
    (number & 255) / 255,
  );
}

export default function Watermark() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [size, setSize] = useState('54');
  const [opacity, setOpacity] = useState('25');
  const [angle, setAngle] = useState('45');
  const [color, setColor] = useState('#9a9a9a');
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
    const label = text.trim();
    if (!label) {
      setError('Type the watermark text first.');
      return;
    }

    setBusy(true);
    setError('');
    setResult(null);
    setProgress(4);

    try {
      const { PDFDocument, StandardFonts, degrees, rgb } = await import('pdf-lib');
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

      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const fontSize = Math.max(8, Math.min(200, Number(size) || 54));
      const textWidth = font.widthOfTextAtSize(label, fontSize);

      targets.forEach((pageNumber, index) => {
        const page = doc.getPage(pageNumber - 1);
        page.drawText(label, {
          x: (page.getWidth() - textWidth) / 2,
          y: page.getHeight() / 2 - fontSize / 3,
          size: fontSize,
          font,
          color: hexToRgb(color, rgb),
          opacity: Math.max(0.02, Math.min(1, (Number(opacity) || 25) / 100)),
          rotate: degrees(Number(angle) || 0),
        });
        setProgress(8 + Math.round(((index + 1) / targets.length) * 80));
      });
      await nextFrame();

      const bytes = await doc.save();
      setProgress(100);
      setResult({
        blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        name: `${baseName(file.name)}-watermarked.pdf`,
        detail: `${targets.length} page${targets.length === 1 ? '' : 's'} marked`,
      });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The watermark could not be added.');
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
          <ResultPanel blob={result.blob} filename={result.name} detail={result.detail} onReset={reset} resetLabel="Watermark another" />
        ) : (
          <>
            <PdfPicker file={file} onFile={choose} onClear={() => { setFile(null); setTotal(null); }} />

            <div className="options">
              <Field label="Watermark text" wide>
                <input
                  className="input"
                  value={text}
                  maxLength={80}
                  placeholder="CONFIDENTIAL"
                  onChange={(event) => setText(event.target.value)}
                />
              </Field>
              <Field label="Size">
                <input
                  className="input"
                  type="number"
                  min={8}
                  max={200}
                  value={size}
                  onChange={(event) => setSize(event.target.value)}
                />
              </Field>
              <Field label={`Opacity — ${opacity}%`}>
                <input
                  className="range"
                  type="range"
                  min={2}
                  max={100}
                  value={opacity}
                  onChange={(event) => setOpacity(event.target.value)}
                />
              </Field>
              <Field label="Angle">
                <select className="select" value={angle} onChange={(event) => setAngle(event.target.value)}>
                  <option value="0">Horizontal</option>
                  <option value="45">Diagonal</option>
                  <option value="90">Vertical</option>
                </select>
              </Field>
              <Field label="Colour">
                <input
                  className="input"
                  type="color"
                  value={color}
                  style={{ padding: 4, height: 38 }}
                  onChange={(event) => setColor(event.target.value)}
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
        <span className="hint">The watermark is drawn into the page content.</span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={apply} disabled={!file || busy}>
              {busy ? 'Applying…' : 'Add watermark'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal open={busy} title="Adding the watermark" subtitle={file?.name} percent={progress} steps={STEPS} />
    </>
  );
}
