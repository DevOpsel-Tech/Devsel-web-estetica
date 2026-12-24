'use client';

import { useEffect, useState, type FormEvent } from 'react';
import AdminShell from '../components/admin-shell';
import { AdminApiError, adminApi, type AdminService } from '../../../lib/admin-api';
import HttpErrorNotice from '../../components/http-error-notice';

export default function AdminServicesPage() {
  const [services, setServices] = useState<AdminService[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loadStatus, setLoadStatus] = useState<number | undefined>();
  const [editService, setEditService] = useState<AdminService | null>(null);
  const [saveError, setSaveError] = useState('');
  const [saveStatus, setSaveStatus] = useState<number | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    adminApi.listServices()
      .then((result) => {
        if (active) setServices(result);
      })
      .catch((error: unknown) => {
        if (active) { setLoadStatus(error instanceof AdminApiError ? error.status : undefined); setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar los servicios.'); }
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editService) return;

    const values = new FormData(event.currentTarget);
    const priceValue = String(values.get('price') ?? '').trim();
    const durationValue = String(values.get('duration') ?? '').trim();
    const update = {
      name: String(values.get('name') ?? '').trim(),
      description: String(values.get('description') ?? '').trim() || null,
      price: priceValue === '' ? null : Number(priceValue),
      duration: durationValue === '' ? null : Number(durationValue),
      sort_order: Number(values.get('sort_order')),
      active: values.get('active') === 'on',
    };

    setSaving(true);
    setSaveError('');
    setSaveStatus(undefined);
    setFieldErrors({});
    setNotice('');
    try {
      const updated = editService.id === 0
        ? await adminApi.createService(update)
        : await adminApi.updateService(editService.id, update);
      setServices((current) => editService.id === 0
        ? [...(current ?? []), updated].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
        : current?.map((service) => service.id === updated.id ? updated : service).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id) ?? null);
      setEditService(null);
      setNotice(editService.id === 0 ? 'El servicio se ha creado.' : 'El servicio se ha actualizado.');
    } catch (error) {
      setSaveStatus(error instanceof AdminApiError ? error.status : undefined);
      if (error instanceof AdminApiError && Object.keys(error.validationErrors).length > 0) {
        setFieldErrors(error.validationErrors);
        setSaveError('Revisa los campos indicados.');
      } else {
        setSaveError(error instanceof Error ? error.message : 'No se pudo guardar el servicio.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(service: AdminService) {
    if (!window.confirm(`¿Eliminar el servicio «${service.name}»?`)) return;
    setDeletingId(service.id);
    setLoadError('');
    setLoadStatus(undefined);
    setSaveError('');
    setNotice('');
    try {
      await adminApi.deleteService(service.id);
      setServices((current) => current?.filter((item) => item.id !== service.id) ?? null);
      if (editService?.id === service.id) setEditService(null);
      setNotice('El servicio se ha eliminado.');
    } catch (error) {
      setLoadStatus(error instanceof AdminApiError ? error.status : undefined);
      setLoadError(error instanceof Error ? error.message : 'No se pudo eliminar el servicio.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-7">
        <header>
          <p className="mb-2 text-xs font-bold tracking-[0.16em] text-stone-600">CONTENIDO DEL CENTRO</p>
          <h1 className="font-serif text-4xl text-forest">Servicios</h1>
          <p className="mt-2 text-stone-600">Consulta y edita los tratamientos que aparecen en la web.</p>
          <button type="button" onClick={() => { setEditService({ id: 0, name: '', description: null, price: null, duration: null, sort_order: 0, active: true }); setFieldErrors({}); setSaveError(''); setNotice(''); }} className="mt-5 rounded-lg bg-forest px-5 py-3 font-semibold text-white">Añadir servicio</button>
        </header>

        {loadError && <HttpErrorNotice message={loadError} status={loadStatus} />}
        {notice && <p className="rounded-lg bg-green-50 p-4 text-green-900" role="status">{notice}</p>}
        {services === null && !loadError && <p role="status" aria-live="polite">Cargando servicios…</p>}
        {services?.length === 0 && <p className="rounded-xl border border-sage bg-white p-6">No hay servicios disponibles.</p>}

        {services && services.length > 0 && (
          <section aria-label="Listado de servicios" className="overflow-hidden rounded-xl border border-sage bg-white">
            <ul className="divide-y divide-stone-200">
              {services.map((service) => (
                <li key={service.id} className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
                  <div className="min-w-0">
                    <h2 className="font-serif text-2xl text-forest">{service.name}</h2>
                    <p className="mt-1 text-sm text-stone-600">
                      {service.active ? 'Publicado' : 'Oculto'}
                      {service.duration !== null ? ` · ${service.duration} min` : ''}
                      {service.price !== null ? ` · ${Number(service.price).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditService(service);
                      setFieldErrors({});
                      setSaveError('');
                      setNotice('');
                    }}
                    className="rounded-lg border border-stone-400 bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    aria-label={`Editar ${service.name}`}
                  >
                    Editar
                  </button>
                  <button type="button" disabled={deletingId !== null} onClick={() => deleteService(service)} className="rounded-lg border border-red-400 bg-white px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:cursor-wait disabled:opacity-60" aria-label={`Eliminar ${service.name}`}>
                    {deletingId === service.id ? 'Eliminando…' : 'Eliminar'}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {editService && (
          <section className="rounded-xl border border-sage bg-white p-5 sm:p-7" aria-labelledby="edit-service-title">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-bold tracking-[0.16em] text-stone-600">EDICIÓN</p>
                <h2 id="edit-service-title" className="font-serif text-3xl text-forest">{editService.id === 0 ? 'Nuevo servicio' : editService.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditService(null)}
                className="rounded-lg px-3 py-2 text-sm text-forest underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Cancelar
              </button>
            </div>
            <form key={editService.id} onSubmit={saveService} className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="service-name" className="mb-2 block text-sm font-semibold">Nombre</label>
                <input id="service-name" name="name" required maxLength={255} defaultValue={editService.name} aria-invalid={Boolean(fieldErrors.name?.length)} aria-describedby={fieldErrors.name?.length ? 'service-name-error' : undefined} className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                {fieldErrors.name?.[0] && <p id="service-name-error" className="mt-1 text-sm text-red-800">{fieldErrors.name[0]}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="service-description" className="mb-2 block text-sm font-semibold">Descripción</label>
                <textarea id="service-description" name="description" rows={4} maxLength={10000} defaultValue={editService.description ?? ''} aria-invalid={Boolean(fieldErrors.description?.length)} aria-describedby={fieldErrors.description?.length ? 'service-description-error' : undefined} className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                {fieldErrors.description?.[0] && <p id="service-description-error" className="mt-1 text-sm text-red-800">{fieldErrors.description[0]}</p>}
              </div>
              <div>
                <label htmlFor="service-price" className="mb-2 block text-sm font-semibold">Precio (€)</label>
                <input id="service-price" name="price" type="number" min="0" max="99999999.99" step="0.01" defaultValue={editService.price ?? ''} aria-invalid={Boolean(fieldErrors.price?.length)} aria-describedby={fieldErrors.price?.length ? 'service-price-error' : undefined} className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                {fieldErrors.price?.[0] && <p id="service-price-error" className="mt-1 text-sm text-red-800">{fieldErrors.price[0]}</p>}
              </div>
              <div>
                <label htmlFor="service-duration" className="mb-2 block text-sm font-semibold">Duración (minutos)</label>
                <input id="service-duration" name="duration" type="number" min="0" max="10080" step="1" defaultValue={editService.duration ?? ''} aria-invalid={Boolean(fieldErrors.duration?.length)} aria-describedby={fieldErrors.duration?.length ? 'service-duration-error' : undefined} className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                {fieldErrors.duration?.[0] && <p id="service-duration-error" className="mt-1 text-sm text-red-800">{fieldErrors.duration[0]}</p>}
              </div>
              <div>
                <label htmlFor="service-sort-order" className="mb-2 block text-sm font-semibold">Orden</label>
                <input id="service-sort-order" name="sort_order" type="number" min="-100000" max="100000" step="1" defaultValue={editService.sort_order} aria-invalid={Boolean(fieldErrors.sort_order?.length)} aria-describedby={fieldErrors.sort_order?.length ? 'service-sort-order-error' : undefined} className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                {fieldErrors.sort_order?.[0] && <p id="service-sort-order-error" className="mt-1 text-sm text-red-800">{fieldErrors.sort_order[0]}</p>}
              </div>
              <label className="flex items-center gap-3 self-end py-3 text-sm font-semibold">
                <input name="active" type="checkbox" defaultChecked={editService.active} className="size-4 accent-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest" />
                Publicado en la web
              </label>
              {saveError && <div className="sm:col-span-2"><HttpErrorNotice message={saveError} status={saveStatus} /></div>}
              <div className="sm:col-span-2">
                <button type="submit" disabled={saving} className="rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
                  {saving ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </AdminShell>
  );
}
