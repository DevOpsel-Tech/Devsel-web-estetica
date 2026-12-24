'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { adminApi, AdminApiError } from '../../../lib/admin-api';
import HttpErrorNotice from '../../components/http-error-notice';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<number | undefined>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setSending(true);
    setError('');
    try {
      await adminApi.requestPasswordReset(email);
      setSent(true);
    } catch (failure) {
      setStatus(failure instanceof AdminApiError ? failure.status : undefined);
      setError(failure instanceof Error ? failure.message : 'No se pudo completar la solicitud.');
    } finally {
      setSending(false);
    }
  }

  return <main className="grid min-h-screen place-items-center bg-cream px-4 py-12 text-ink">
    <section className="w-full max-w-md rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-9">
      <h1 className="font-serif text-4xl text-forest">Recuperar contraseña</h1>
      {sent ? <p role="status" className="mt-4 leading-7">Si existe una cuenta con ese correo, recibirás un enlace para recuperar el acceso. Revisa también la carpeta de correo no deseado.</p> : <>
        <p className="mt-4 leading-7 text-stone-600">Introduce el correo de tu cuenta y te enviaremos las instrucciones.</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label htmlFor="email" className="text-sm font-semibold">Correo electrónico</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={255} className="w-full rounded-lg border border-stone-400 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
          {error && <HttpErrorNotice message={error} status={status} />}
          <button type="submit" disabled={sending} className="rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink disabled:opacity-60">{sending ? 'Enviando…' : 'Enviar enlace'}</button>
        </form>
      </>}
      <p className="mt-6 text-sm"><Link href="/admin/login" className="text-forest underline underline-offset-4">Volver al inicio de sesión</Link></p>
    </section>
  </main>;
}
