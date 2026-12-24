'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { adminApi, AdminApiError } from '../../../lib/admin-api';
import HttpErrorNotice from '../../components/http-error-notice';

export default function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<number | undefined>();

  useEffect(() => { window.history.replaceState(null, '', '/admin/reset-password'); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') ?? '');
    const confirmation = String(data.get('password_confirmation') ?? '');
    if (password !== confirmation) { setError('Las contraseñas no coinciden.'); return; }
    setError('');
    setSending(true);
    try {
      await adminApi.resetPassword(email, token, password, confirmation);
      setDone(true);
    } catch (failure) {
      setStatus(failure instanceof AdminApiError ? failure.status : undefined);
      setError(failure instanceof Error ? failure.message : 'No se pudo cambiar la contraseña.');
    } finally { setSending(false); }
  }

  return <main className="grid min-h-screen place-items-center bg-cream px-4 py-12 text-ink">
    <section className="w-full max-w-md rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-9">
      <h1 className="font-serif text-4xl text-forest">Cambiar contraseña</h1>
      {done ? <p role="status" className="mt-4">Tu contraseña se ha actualizado. Ya puedes iniciar sesión.</p> : !token || !email ? <p role="alert" className="mt-4">El enlace no está completo. Solicita uno nuevo.</p> : <>
        <p className="mt-4 text-stone-600">Elige una contraseña de al menos 12 caracteres, con letras y números.</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label htmlFor="password" className="text-sm font-semibold">Nueva contraseña</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={1024} className="w-full rounded-lg border border-stone-400 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
          <label htmlFor="password_confirmation" className="text-sm font-semibold">Repite la contraseña</label>
          <input id="password_confirmation" name="password_confirmation" type="password" autoComplete="new-password" required minLength={12} maxLength={1024} className="w-full rounded-lg border border-stone-400 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
          {error && <HttpErrorNotice message={error} status={status} />}
          <button type="submit" disabled={sending} className="rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink disabled:opacity-60">{sending ? 'Guardando…' : 'Guardar contraseña'}</button>
        </form>
      </>}
      <p className="mt-6 text-sm"><Link href={done ? '/admin/login' : '/admin/forgot-password'} className="text-forest underline underline-offset-4">{done ? 'Ir al inicio de sesión' : 'Solicitar otro enlace'}</Link></p>
    </section>
  </main>;
}
