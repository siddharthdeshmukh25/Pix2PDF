'use client';

import { useRef, useState } from 'react';
import type { PDFDocument } from 'pdf-lib';
import Icon from '@/components/Icon';
import { Dropzone, Field, Notice, ProcessingModal, ResultPanel } from '@/components/ToolKit';
import {
  PAGE_SIZES,
  baseName,
  nextFrame,
  renderImage,
  type PageSizeKey,
} from '@/lib/pdf';

type Item = { id: string; file: File; url: string; rotation: number };
type SizeOption = PageSizeKey | 'fit';

const STEPS = ['Reading your images', 'Sizing the pages', 'Building the PDF', 'Finishing up'];

export default function ImagesToPdf({
  accept = 'image/jpeg,image/png,image/webp',
  defaultSize = 'a4',
}: {
  accept?: string;
  defaultSize?: SizeOption;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [size, setSize] = useState<SizeOption>(defaultSize);
  const [orientation, setOrientation] = useState<'auto' | 'portrait' | 'landscape'>('auto');
  const [margin, setMargin] = useState('0');
  const [quality, setQuality] = useState('high');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; name: string; pages: number } | null>(null);
  const counter = useRef(0);

  function addFiles(files: File[]) {
    const images = files.filter((file) => file.type.startsWith('image/'));
    if (images.length === 0) {
      setError('Please choose image files — JPG, PNG or WebP.');
      return;
    }
    setError('');
    setResult(null);
    setItems((previous) => [
      ...previous,
      ...images.map((file) => ({
        id: `image-${counter.current++}`,
        file,
        url: URL.createObjectURL(file),
        rotation: 0,
      })),
    ]);
  }

  function move(index: number, direction: -1 | 1) {
    setItems((previous) => {
      const target = index + direction;
      if (target < 0 || target >= previous.length) return previous;
      const copy = [...previous];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  async function convert() {
    if (items.length === 0 || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    setProgress(3);

    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const marginPoints = Number(margin) * 2.83465;
      const maxSide = quality === 'small' ? 1500 : quality === 'high' ? 2400 : 3200;

      for (let index = 0; index < items.length; index += 1) {
        const item = items[index];
        const rendered = await renderImage(item.file, { rotation: item.rotation, maxSide });
        const embedded = await doc.embedJpg(new Uint8Array(await rendered.blob.arrayBuffer()));

        let pageWidth: number;
        let pageHeight: number;

        if (size === 'fit') {
          pageWidth = rendered.width * 0.75;
          pageHeight = rendered.height * 0.75;
        } else {
          const preset = PAGE_SIZES[size];
          const long = Math.max(preset.width, preset.height);
          const short = Math.min(preset.width, preset.height);
          const landscape =
            orientation === 'landscape' ||
            (orientation === 'auto' && rendered.width > rendered.height);
          pageWidth = landscape ? long : short;
          pageHeight = landscape ? short : long;
        }

        const page = doc.addPage([pageWidth, pageHeight]);
        const boxWidth = Math.max(1, pageWidth - marginPoints * 2);
        const boxHeight = Math.max(1, pageHeight - marginPoints * 2);
        const scale = Math.min(boxWidth / rendered.width, boxHeight / rendered.height);
        const drawWidth = rendered.width * scale;
        const drawHeight = rendered.height * scale;

        page.drawImage(embedded, {
          x: (pageWidth - drawWidth) / 2,
          y: (pageHeight - drawHeight) / 2,
          width: drawWidth,
          height: drawHeight,
        });

        setProgress(6 + Math.round(((index + 1) / items.length) * 82));
        await nextFrame();
      }

      setProgress(94);
      const bytes = await doc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const total = items.length;
      const name =
        total === 1
          ? `${baseName(items[0].file.name)}.pdf`
          : `${baseName(items[0].file.name)}-and-${total - 1}-more.pdf`;

      setProgress(100);
      setResult({ blob, name, pages: total });
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'Something went wrong while creating the PDF.');
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setItems([]);
    setResult(null);
    setError('');
    setProgress(0);
  }

  return (
    <>
      <div className="workspace-body">
        {result ? (
          <>
            <ResultPanel
              blob={result.blob}
              filename={result.name}
              detail={`${result.pages} page${result.pages === 1 ? '' : 's'}`}
              onReset={reset}
            />
            <p className="hint" style={{ marginTop: 14, fontSize: 13.5, color: 'var(--ink-3)' }}>
              The PDF was built from {result.pages} image{result.pages === 1 ? '' : 's'} at{' '}
              {size === 'fit' ? 'full page size' : PAGE_SIZES[size].label.split(' (')[0]}. Nothing was
              uploaded to a server.
            </p>
          </>
        ) : (
          <>
            {items.length === 0 ? (
              <Dropzone
                accept={accept}
                onFiles={addFiles}
                title="Select images or drop them here"
                hint="JPG, PNG and WebP · add as many as you like"
              />
            ) : (
              <>
                <ul className="file-list">
                  {items.map((item, index) => (
                    <li className="file-row" key={item.id}>
                      <img
                        className="thumb"
                        src={item.url}
                        alt=""
                        style={{ transform: `rotate(${item.rotation}deg)` }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className="file-name">{item.file.name}</div>
                        <div className="file-meta">
                          Page {index + 1}
                          {item.rotation ? ` · rotated ${item.rotation}°` : ''}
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
                          disabled={index === items.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <Icon name="chevron" size={15} className="flip-down" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Rotate 90 degrees"
                          onClick={() =>
                            setItems((previous) =>
                              previous.map((entry) =>
                                entry.id === item.id
                                  ? { ...entry, rotation: (entry.rotation + 90) % 360 }
                                  : entry,
                              ),
                            )
                          }
                        >
                          <Icon name="rotate" size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          aria-label="Remove image"
                          onClick={() => setItems((previous) => previous.filter((e) => e.id !== item.id))}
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
                  <Dropzone
                    compact
                    accept={accept}
                    onFiles={addFiles}
                    title="Add more images"
                    hint=""
                  />
                </div>

                <div className="options">
                  <Field label="Page size">
                    <select className="select" value={size} onChange={(e) => setSize(e.target.value as SizeOption)}>
                      <option value="a4">A4</option>
                      <option value="letter">US Letter</option>
                      <option value="legal">US Legal</option>
                      <option value="fit">Match each image</option>
                    </select>
                  </Field>
                  <Field label="Orientation">
                    <select
                      className="select"
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value as typeof orientation)}
                      disabled={size === 'fit'}
                    >
                      <option value="auto">Auto</option>
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </Field>
                  <Field label="Margin">
                    <select className="select" value={margin} onChange={(e) => setMargin(e.target.value)}>
                      <option value="0">None</option>
                      <option value="10">10 mm</option>
                      <option value="20">20 mm</option>
                    </select>
                  </Field>
                  <Field label="Image quality">
                    <select className="select" value={quality} onChange={(e) => setQuality(e.target.value)}>
                      <option value="small">Smaller file</option>
                      <option value="high">Balanced (recommended)</option>
                      <option value="max">Maximum detail</option>
                    </select>
                  </Field>
                </div>
              </>
            )}
            {error && <Notice>{error}</Notice>}
          </>
        )}
      </div>

      <div className="workspace-foot">
        <span className="hint">
          {items.length === 0
            ? 'Your images never leave this device.'
            : `${items.length} image${items.length === 1 ? '' : 's'} ready · ${baseName(items[0].file.name)}.pdf`}
        </span>
        <div className="actions">
          {items.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={busy}>
              Clear
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={convert}
            disabled={items.length === 0 || busy}
          >
            {busy ? 'Creating…' : 'Create PDF'}
          </button>
        </div>
      </div>

      <ProcessingModal
        open={busy}
        title="Creating your PDF"
        subtitle={items.length === 1 ? items[0].file.name : `${items.length} images`}
        percent={progress}
        steps={STEPS}
      />
    </>
  );
}
