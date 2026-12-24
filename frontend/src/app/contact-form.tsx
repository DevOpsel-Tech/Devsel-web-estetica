'use client';

import { useState, type FormEvent } from 'react';
import { PublicContactError, sendBusinessContact } from '../lib/public-contact-api';
import HttpErrorNotice from './components/http-error-notice';

export default function ContactForm({ businessSlug }: { businessSlug: string }) {
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string; status?: number } | null>(null);
  const [sending, setSending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSending(true);
    setFeedback(null);
    try {
      await sendBusinessContact(businessSlug, {
        name: String(values.get('name') ?? ''),
        email: String(values.get('email') ?? ''),
        phone: String(values.get('phone') ?? ''),
        message: String(values.get('message') ?? ''),
      });
      form.reset();
      setFeedback({ type: 'success', message: 'Gracias. Hemos recibido tu mensaje.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'No se pudo enviar el mensaje.',
        status: error instanceof PublicContactError ? error.status : undefined,
      });
    } finally { setSending(false); }
  }
  return <form onSubmit={submit} className="contact-form">
    <label><span className="label-copy">Nombre</span><input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>
    <label><span className="label-copy">Correo electrónico</span><input name="email" type="email" required maxLength={255} autoComplete="email" /></label>
    <label><span className="label-copy">Teléfono <span className="label-hint">(opcional)</span></span><input name="phone" type="tel" maxLength={50} autoComplete="tel" /></label>
    <label><span className="label-copy">Mensaje</span><textarea name="message" required minLength={10} maxLength={2000} rows={5} /></label>
    <button disabled={sending || !businessSlug} type="submit">{sending ? 'Enviando…' : 'Enviar mensaje'}</button>
    {!businessSlug && <p>El contacto todavía no está configurado.</p>}
    {feedback?.type === 'error' && <HttpErrorNotice message={feedback.message} status={feedback.status} />}
    {feedback?.type === 'success' && <p role="status">{feedback.message}</p>}
  </form>;
}
