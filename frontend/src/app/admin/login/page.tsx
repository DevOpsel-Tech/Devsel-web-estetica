'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AdminApiError, adminApi } from '../../../lib/admin-api';
import HttpErrorNotice from '../../components/http-error-notice';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [errorStatus, setErrorStatus] = useState<number | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSubmitting(true);
    setError('');
    setErrorStatus(undefined);
    setFieldErrors({});

    try {
      await adminApi.login(String(values.get('email')), String(values.get('password')));
      router.replace('/admin/services');
    } catch (requestError) {
      if (requestError instanceof AdminApiError && Object.keys(requestError.validationErrors).length > 0) {
        setFieldErrors(requestError.validationErrors);
        setErrorStatus(requestError.status);
        setError('Revisa los campos indicados.');
      } else {
        setErrorStatus(requestError instanceof AdminApiError ? requestError.status : undefined);
        setError(requestError instanceof Error ? requestError.message : 'No se pudo iniciar sesión.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-cream px-4 py-12 text-ink">
      <section className="w-full max-w-md rounded-2xl border border-sage bg-white p-6 shadow-sm sm:p-9" aria-labelledby="login-title">
        <Link href="/" className="text-xs font-bold tracking-[0.16em] text-forest">
          ESTÉTICA <span className="text-olive">·</span> BIENESTAR
        </Link>
        <p className="mb-3 mt-10 text-xs font-bold tracking-[0.16em] text-stone-600">ÁREA PRIVADA</p>
        <h1 id="login-title" className="font-serif text-4xl text-forest">Iniciar sesión</h1>
        <p className="mt-3 leading-7 text-stone-600">Accede para gestionar los servicios y revisar los mensajes recibidos.</p>

        <form className="mt-8 space-y-5" onSubmit={submit}>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={255}
              aria-invalid={Boolean(fieldErrors.email?.length)}
              aria-describedby={fieldErrors.email?.length ? 'email-error' : undefined}
              className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            />
            {fieldErrors.email?.[0] && <p id="email-error" className="mt-1 text-sm text-red-800">{fieldErrors.email[0]}</p>}
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={1024}
              aria-invalid={Boolean(fieldErrors.password?.length)}
              aria-describedby={fieldErrors.password?.length ? 'password-error' : undefined}
              className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            />
            {fieldErrors.password?.[0] && <p id="password-error" className="mt-1 text-sm text-red-800">{fieldErrors.password[0]}</p>}
          </div>
          {error && <HttpErrorNotice message={error} status={errorStatus} />}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {submitting ? 'Comprobando…' : 'Entrar'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm"><Link className="text-forest underline underline-offset-4" href="/admin/forgot-password">¿Has olvidado tu contraseña?</Link></p>
      </section>
    </main>
  );
}
