'use client';

import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import Icon from './Icon';
import { download, formatBytes } from '@/lib/pdf';

export function Dropzone({
  accept,
  multiple = true,
  onFiles,
  title,
  hint,
  compact = false,
  disabled = false,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  hint: string;
  compact?: boolean;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const id = useId();

  function pick(files: FileList | null) {
    if (!files || files.length === 0) return;
    onFiles(Array.from(files));
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    pick(event.dataTransfer.files);
  }

  return (
    <div
      className={`dropzone${compact ? ' dropzone-compact' : ''}${dragging ? ' is-over' : ''}`}
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      aria-labelledby={id}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!disabled) inputRef.current?.click();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      {compact ? (
        <>
          <Icon name="upload" size={16} />
          <span id={id} style={{ fontSize: 'inherit' }}>
            {title}
          </span>
        </>
      ) : (
        <>
          <div className="dz-icon">
            <Icon name="upload" size={21} />
          </div>
          <strong id={id}>{title}</strong>
          <span>{hint}</span>
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(event) => {
          pick(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
}

export function ProcessingModal({
  open,
  title,
  subtitle,
  percent,
  steps,
  note = 'Files are processed on this device. Nothing is uploaded or stored.',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  percent: number;
  steps: string[];
  note?: string;
}) {
  if (!open) return null;
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const activeIndex = Math.min(steps.length - 1, Math.floor((value / 100) * steps.length));

  return (
    <div className="progress-overlay" role="status" aria-live="polite">
      <div className="progress-card">
        <h2>{title}</h2>
        {subtitle && <p className="sub">{subtitle}</p>}

        <div className="bar" aria-hidden="true">
          <i style={{ width: `${value}%` }} />
        </div>
        <div className="bar-label">
          <span>{steps[activeIndex]}</span>
          <span>{value}%</span>
        </div>

        <ul className="progress-steps">
          {steps.map((step, index) => {
            const done = value >= ((index + 1) / steps.length) * 100;
            const active = index === activeIndex && !done;
            return (
              <li
                key={step}
                className={done ? 'is-done' : active ? 'is-active' : undefined}
              >
                <span className="dot">{done ? <Icon name="check" size={11} strokeWidth={3} /> : null}</span>
                {step}
              </li>
            );
          })}
        </ul>

        <p className="progress-note">{note}</p>
      </div>
    </div>
  );
}

export function ResultPanel({
  blob,
  filename,
  detail,
  onReset,
  resetLabel = 'Start over',
}: {
  blob: Blob;
  filename: string;
  detail?: string;
  onReset: () => void;
  resetLabel?: string;
}) {
  return (
    <div className="result">
      <span className="ok-icon">
        <Icon name="check" size={16} strokeWidth={3} />
      </span>
      <div>
        <div className="r-name">{filename}</div>
        <div className="r-meta">
          {formatBytes(blob.size)}
          {detail ? ` · ${detail}` : ''}
        </div>
      </div>
      <div className="r-actions">
        <button type="button" className="btn btn-outline" onClick={onReset}>
          {resetLabel}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => download(blob, filename)}>
          Download
        </button>
      </div>
    </div>
  );
}

export function Notice({ children, tone = 'error' }: { children: ReactNode; tone?: 'error' | 'info' }) {
  return <div className={`notice${tone === 'info' ? ' info' : ''}`}>{children}</div>;
}

export function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="field" style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <label>{label}</label>
      {children}
    </div>
  );
}
