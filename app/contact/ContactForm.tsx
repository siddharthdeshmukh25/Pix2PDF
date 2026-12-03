'use client';

import { useState } from 'react';
import { Notice } from '@/components/ToolKit';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    setMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          subject: data.get('subject'),
          message: data.get('message'),
          website: data.get('website'),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'The message could not be sent. Please try again.');
      }
      setStatus('sent');
      form.reset();
    } catch (thrown) {
      setStatus('error');
      setMessage(thrown instanceof Error ? thrown.message : 'The message could not be sent.');
    }
  }

  if (status === 'sent') {
    return (
      <Notice tone="info">
        Thanks — your message is on its way. Replies usually take a day or two.
      </Notice>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input className="input" id="name" name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="field full">
          <label htmlFor="subject">Subject</label>
          <input className="input" id="subject" name="subject" required />
        </div>
        <div className="field full">
          <label htmlFor="message">Message</label>
          <textarea className="input" id="message" name="message" required rows={6} />
        </div>
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
        />
      </div>

      {status === 'error' && <Notice>{message}</Notice>}

      <div style={{ marginTop: 16 }}>
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
