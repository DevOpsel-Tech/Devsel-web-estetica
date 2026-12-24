'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminShell from '../../components/admin-shell';
import ContactTimestamp from '../../components/contact-timestamp';
import { AdminApiError, adminApi, type AdminContact } from '../../../../lib/admin-api';
import HttpErrorNotice from '../../../components/http-error-notice';

export default function AdminContactDetailPage() {
  const { contactId: rawContactId } = useParams<{ contactId: string }>();
  const contactId = Number(rawContactId);
  const validContactId = /^\d+$/.test(rawContactId) && Number.isSafeInteger(contactId) && contactId > 0;
  const [contact, setContact] = useState<AdminContact | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [errorStatus, setErrorStatus] = useState<number | undefined>();
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setContact(null);
    setError('');
    setErrorStatus(undefined);
    setNotice('');
    setLoading(true);

    if (!validContactId) {
      setError('El identificador del mensaje no es válido.');
      setLoading(false);
      return () => {
        active = false;
      };
    }

    adminApi.getContact(contactId)
      .then((result) => {
        if (active) setContact(result);
      })
      .catch((requestError: unknown) => {
        if (active) { setErrorStatus(requestError instanceof AdminApiError ? requestError.status : undefined); setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar el mensaje.'); }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [contactId, validContactId]);

  async function toggleRead() {
    if (!contact) return;
    setUpdating(true);
    setError('');
    setNotice('');

    try {
      const updated = await adminApi.updateContact(contact.id, !contact.read);
      setContact(updated);
      setNotice(updated.read ? 'El mensaje se ha marcado como leído.' : 'El mensaje se ha marcado como nuevo.');
    } catch (requestError) {
      setErrorStatus(requestError instanceof AdminApiError ? requestError.status : undefined);
      setError(requestError instanceof Error ? requestError.message : 'No se pudo actualizar el estado del mensaje.');
    } finally {
      setUpdating(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-7">
        <Link
          href="/admin/contacts"
          className="inline-flex rounded-lg border border-sage px-4 py-2 text-sm font-semibold text-forest hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          Volver a contactos
        </Link>

        {error && <HttpErrorNotice message={error} status={errorStatus} />}
        {notice && <p className="rounded-lg bg-green-50 p-4 text-green-900" role="status">{notice}</p>}
        {loading && <p role="status" aria-live="polite">Cargando mensaje…</p>}
        {!loading && contact && (
          <article className="rounded-xl border border-sage bg-white p-5 sm:p-8">
            <header className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="mb-2 text-xs font-bold tracking-[0.16em] text-stone-600">MENSAJE DE CONTACTO</p>
                <h1 className="font-serif text-4xl text-forest">{contact.name}</h1>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">
                  <a className="underline underline-offset-4 hover:text-forest" href={`mailto:${contact.email}`}>{contact.email}</a>
                  {contact.phone && <a className="underline underline-offset-4 hover:text-forest" href={`tel:${contact.phone}`}>{contact.phone}</a>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${contact.read ? 'bg-stone-100 text-stone-700' : 'bg-olive/20 text-forest'}`}>
                  {contact.read ? 'Leído' : 'Nuevo'}
                </span>
                <ContactTimestamp value={contact.created_at} />
              </div>
            </header>

            <div className="my-7 border-t border-sage" />
            <p className="whitespace-pre-wrap leading-8 text-ink">{contact.message}</p>
            <button
              type="button"
              onClick={toggleRead}
              disabled={updating}
              className="mt-8 rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {updating ? 'Actualizando…' : contact.read ? 'Marcar como nuevo' : 'Marcar como leído'}
            </button>
          </article>
        )}
      </div>
    </AdminShell>
  );
}
