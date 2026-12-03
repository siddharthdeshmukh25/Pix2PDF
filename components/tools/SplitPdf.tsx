'use client';

import { useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import PdfPicker from '@/components/PdfPicker';
import { Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import { baseName, loadPdf, nextFrame } from '@/lib/pdf';

type Group = { label: string; pages: number[] };
const STEPS = ['Opening the PDF', 'Splitting the pages', 'Naming the files', 'Packing the ZIP'];

function parseGroups(input: string, total: number): { groups: Group[]; error?: string } {
  const groups: Group[] = [];
  for (const raw of input.split(',')) {
    const part = raw.trim();
    if (!part) continue;

    const range = part.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (range) {
      let from = Number(range[1]);
      let to = Number(range[2]);
      if (from > to) [from, to] = [to, from];
      if (from < 1 || to > total) {
        return { groups: [], error: `“${part}” is outside this document (1–${total}).` };
      }
      const pages: number[] = [];
      for (let page = from; page <= to; page += 1) pages.push(page);
      groups.push({ label: `pages-${from}-${to}`, pages });
      continue;
    }

    if (!/^\d+$/.test(part)) {
      return { groups: [], error: `“${part}” is not a page or range.` };
    }
    const page = Number(part);
    if (page < 1 || page > total) {
      return { groups: [], error: `Page ${page} does not exist (1–${total}).` };
    }
    groups.push({ label: `page-${page}`, pages: [page] });
  }

  if (groups.length === 0) return { groups: [], error: 'Enter at least one page or range.' };
  return { groups };
}

export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'each' | 'ranges'>('each');
  const [ranges, setRanges] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; name: string; detail: string } | null>(null);

  async function split() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(3);

    try {
      const source = await loadPdf(file);
      const total = source.getPageCount();
      setProgress(10);

      const { groups, error: groupError } = mode === 'each'
        ? { groups: Array.from({ length: total }, (_, i) => ({ label: `page-${i + 1}`, pages: [i + 1] })), error: undefined }
        : parseGroups(ranges, total);

      if (groupError) throw new Error(groupError);
      if (!groups) throw new Error('Enter at least one page or range.');

      const base = baseName(file.name);
      const entries: Record<string, Uint8Array> = {};
      let single: Uint8Array | null = null;

      for (let index = 0; index < groups.length; index += 1) {
        const group = groups[index];
        const { PDFDocument } = await import('pdf-lib');
        const target = await PDFDocument.create();
        const copied = await target.copyPages(
          source,
          group.pages.map((page) => page - 1),
        );
        copied.forEach((page) => target.addPage(page));
        const bytes = await target.save();
        entries[`${base}-${group.label}.pdf`] = bytes;
        if (groups.length === 1) single = bytes;

        setProgress(12 + Math.round(((index + 1) / groups.length) * 74));
        await nextFrame();
      }

      setProgress(94);
      if (groups.length === 1 && single) {
        setResult({
          blob: new Blob([new Uint8Array(single)], { type: 'application/pdf' }),
          name: `${base}-${groups[0].label}.pdf`,
          detail: `${groups[0].pages.length} page${groups[0].pages.length === 1 ? '' : 's'}`,
        });
      } else {
        const { zipSync } = await import('fflate');
        const zipped = zipSync(entries, { level: 6 });
        setResult({
          blob: new Blob([new Uint8Array(zipped)], { type: 'application/zip' }),
          name: `${base}-split.zip`,
          detail: `${groups.length} files`,
        });
      }
      setProgress(100);
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The PDF could not be split.');
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError('');
    setRanges('');
    setProgress(0);
  }

  return (
    <>
      <div className="workspace-body">
        {result ? (
          <ResultPanel
            blob={result.blob}
            filename={result.name}
            detail={result.detail}
            onReset={reset}
            resetLabel="Split another"
          />
        ) : (
          <>
            <PdfPicker file={file} onFile={(picked) => { setFile(picked); setResult(null); setError(''); }} onClear={() => setFile(null)} />

            <div className="options" style={{ marginTop: 18 }}>
              <label className="check" style={{ alignSelf: 'end', height: 38 }}>
                <input type="radio" name="split-mode" checked={mode === 'each'} onChange={() => setMode('each')} />
                One file per page
              </label>
              <label className="check" style={{ alignSelf: 'end', height: 38 }}>
                <input type="radio" name="split-mode" checked={mode === 'ranges'} onChange={() => setMode('ranges')} />
                Custom ranges
              </label>
              {mode === 'ranges' && (
                <div className="field">
                  <label htmlFor="split-ranges">Ranges</label>
                  <input
                    id="split-ranges"
                    className="input"
                    placeholder="1-3, 4, 5-8"
                    value={ranges}
                    onChange={(event) => setRanges(event.target.value)}
                  />
                </div>
              )}
            </div>

            {error && <Notice>{error}</Notice>}
          </>
        )}
      </div>

      <div className="workspace-foot">
        <span className="hint">Each part becomes its own PDF inside one ZIP.</span>
        <div className="actions">
          {file && !result && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          {!result && (
            <button type="button" className="btn btn-primary" onClick={split} disabled={!file || busy}>
              {busy ? 'Splitting…' : 'Split PDF'}
            </button>
          )}
        </div>
      </div>

      <ProcessingModal
        open={busy}
        title="Splitting your PDF"
        subtitle={file?.name}
        percent={progress}
        steps={STEPS}
      />
    </>
  );
}
