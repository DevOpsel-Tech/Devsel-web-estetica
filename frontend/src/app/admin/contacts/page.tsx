'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import AdminShell from '../components/admin-shell';
import ContactTimestamp from '../components/contact-timestamp';
import { AdminApiError, adminApi, type AdminContact } from '../../../lib/admin-api';
import HttpErrorNotice from '../../components/http-error-notice';

type ContactFilter = 'all' | 'unread' | 'read';

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<AdminContact[] | null>(null);
  const [error, setError] = useState('');
  const [errorStatus, setErrorStatus] = useState<number | undefined>();
  const [filter, setFilter] = useState<ContactFilter>('all');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [updating, setUpdating] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setContacts(null);
    setError('');
    adminApi.listContacts(page)
      .then((result) => {
        if (active) { setContacts(result.data); setLastPage(result.last_page); }
      })
      .catch((requestError: unknown) => {
        if (active) { setErrorStatus(requestError instanceof AdminApiError ? requestError.status : undefined); setError(requestError instanceof Error ? requestError.message : 'No se pudieron cargar los contactos.'); }
      });
    return () => {
      active = false;
    };
  }, [page]);

  async function toggleRead(contact: AdminContact) {
    setUpdating(contact.id);
    setError('');
    setNotice('');
    try {
      const updated = await adminApi.updateContact(contact.id, !contact.read);
      setContacts((current) => current?.map((item) => item.id === updated.id ? updated : item) ?? null);
      setNotice(updated.read ? 'El mensaje se ha marcado como leído.' : 'El mensaje se ha marcado como nuevo.');
    } catch (requestError) {
      setErrorStatus(requestError instanceof AdminApiError ? requestError.status : undefined);
      setError(requestError instanceof Error ? requestError.message : 'No se pudo actualizar el mensaje.');
    } finally { setUpdating(null); }
  }

  const visibleContacts = useMemo(() => {
    if (!contacts) return [];
    if (filter === 'unread') return contacts.filter((contact) => !contact.read);
    if (filter === 'read') return contacts.filter((contact) => contact.read);
    return contacts;
  }, [contacts, filter]);

  return (
    <AdminShell>
      <div className="space-y-7">
        <header>
          <p className="mb-2 text-xs font-bold tracking-[0.16em] text-stone-600">MENSAJES RECIBIDOS</p>
          <h1 className="font-serif text-4xl text-forest">Contactos</h1>
          <p className="mt-2 text-stone-600">Consulta los mensajes enviados desde el formulario de la web.</p>
        </header>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar mensajes">
          {([
            ['all', 'Todos'],
            ['unread', 'Nuevos'],
            ['read', 'Leídos'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                filter === value ? 'bg-forest text-white' : 'border border-stone-400 bg-white text-forest hover:bg-sage'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && <HttpErrorNotice message={error} status={errorStatus} />}
        {notice && <p className="rounded-lg bg-green-50 p-4 text-green-900" role="status">{notice}</p>}
        {contacts === null && !error && <p role="status" aria-live="polite">Cargando mensajes…</p>}
        {contacts?.length === 0 && <p className="rounded-xl border border-sage bg-white p-6">Todavía no hay mensajes.</p>}
        {contacts && contacts.length > 0 && visibleContacts.length === 0 && (
          <p className="rounded-xl border border-sage bg-white p-6">No hay mensajes en este filtro.</p>
        )}

        <div className="space-y-4">
          {visibleContacts.map((contact) => (
            <article key={contact.id} className="rounded-xl border border-sage bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl text-forest">{contact.name}</h2>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-600">
                    <a className="underline underline-offset-4 hover:text-forest" href={`mailto:${contact.email}`}>{contact.email}</a>
                    {contact.phone && <a className="underline underline-offset-4 hover:text-forest" href={`tel:${contact.phone}`}>{contact.phone}</a>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${contact.read ? 'bg-stone-100 text-stone-700' : 'bg-olive/20 text-forest'}`}>
                    {contact.read ? 'Leído' : 'Nuevo'}
                  </span>
                  <ContactTimestamp value={contact.created_at} />
                </div>
              </div>
              <p className="mt-5 line-clamp-2 whitespace-pre-wrap leading-7 text-ink">{contact.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={`/admin/contacts/${contact.id}`}
                  className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  Ver mensaje
                </Link>
                <button type="button" disabled={updating !== null} onClick={() => toggleRead(contact)} className="rounded-lg border border-stone-400 bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-wait disabled:opacity-60">
                  {updating === contact.id ? 'Actualizando…' : contact.read ? 'Marcar como nuevo' : 'Marcar como leído'}
                </button>
              </div>
            </article>
          ))}
        </div>
        {lastPage > 1 && <nav aria-label="Páginas de contactos" className="flex items-center gap-4"><button type="button" className="rounded-lg border border-stone-400 bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</button><span>Página {page} de {lastPage}</span><button type="button" className="rounded-lg border border-stone-400 bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Siguiente</button></nav>}
      </div>
    </AdminShell>
  );
}
