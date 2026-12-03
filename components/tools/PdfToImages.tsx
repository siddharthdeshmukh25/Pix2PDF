'use client';

import { useState } from 'react';
import PdfPicker from '@/components/PdfPicker';
import { Field, Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame } from '@/lib/pdf';

const STEPS = ['Opening the PDF', 'Rendering each page', 'Compressing images', 'Packing the ZIP'];

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [dpi, setDpi] = useState('150');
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

  async function render() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(3);

    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const data = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjs.getDocument({ data }).promise;
      const pageCount = pdf.numPages;
      const scale = Math.max(0.6, Math.min(6, (Number(dpi) || 150) / 72));
      const base = baseName(file.name);
      const extension = format === 'png' ? 'png' : 'jpg';
      const entries: Record<string, Uint8Array> = {};
      let single: Blob | null = null;
      let singleName = '';

      for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('This browser could not draw the pages.');

        if (format === 'jpeg') {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvasContext: context, viewport }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (output) => (output ? resolve(output) : reject(new Error('A page could not be exported.'))),
            format === 'png' ? 'image/png' : 'image/jpeg',
            0.92,
          );
        });

        const name = `${base}-page-${String(pageNumber).padStart(2, '0')}.${extension}`;
        entries[name] = new Uint8Array(await blob.arrayBuffer());
        if (pageCount === 1) {
          single = blob;
          singleName = name;
        }

        setProgress(5 + Math.round((pageNumber / pageCount) * 82));
        await nextFrame();
      }

      await pdf.destroy();
      setProgress(94);

      if (single) {
        setResult({ blob: single, name: singleName, detail: '1 page' });
      } else {
        const { zipSync } = await import('fflate');
        const zipped = zipSync(entries, { level: 6 });
        setResult({
          blob: new Blob([new Uint8Array(zipped)], { type: 'application/zip' }),
          name: `${base}-images.zip`,
          detail: `${pageCount} images · ${format === 'png' ? 'PNG' : 'JPG'}`,
        });
      }
      setProgress(100);
    } catch (thrown) {
      setError(
        thrown instanceof Error
          ? thrown.message
          : 'The pages could not be rendered. Password-protected PDFs are not supported.',
      );
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setTotal(null);
    setResult(null);
    setError('');
    setProgress(0);
  }

  return (
    <>
      <div className="workspace-body">
        {result ? (
          <ResultPanel blob={result.blob} filename={result.name} detail={result.detail} onReset={reset} resetLabel="Convert another" />
        ) : (
          <>
            <PdfPicker file={file} onFile={choose} onClear={() => { setFile(null); setTotal(null); }} />

            <div className="options">
              <Field label="Image format">
                <select className="select" value={format} onChange={(event) => setFormat(event.target.value as 'png' | 'jpeg')}>
                  <option value="png">PNG (sharpest)</option>
                  <option value="jpeg">JPG (smaller)</option>
                </select>
              </Field>
              <Field label="Resolution">
                <select className="select" value={dpi} onChange={(event) => setDpi(event.target.value)}>
                  <option value="120">120 DPI — chat</option>
                  <option value="150">150 DPI — screen</option>
                  <option value="200">200 DPI — print</option>
                  <option value="300">300 DPI — archive</option>
                </select>
              </Field>
            </div>
            {error && <Notice>{error}</Notice>}
          </>
        )}
      </div>

      <div className="workspace-foot">
        <span className="hint">
          {total ? `${total} page${total === 1 ? '' : 's'} ready to render.` : 'Every page becomes one image, named in order.'}
        </span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={render} disabled={!file || busy}>
              {busy ? 'Rendering…' : 'Convert to images'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal open={busy} title="Rendering your pages" subtitle={file?.name} percent={progress} steps={STEPS} />
    </>
  );
}
