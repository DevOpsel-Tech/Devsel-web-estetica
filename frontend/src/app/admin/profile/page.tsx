'use client';

import { useEffect, useState, type FormEvent } from 'react';
import AdminShell from '../components/admin-shell';
import { AdminApiError, adminApi } from '../../../lib/admin-api';
import {
  BUSINESS_PROFILE_DAYS,
  type BusinessProfile,
  type BusinessProfileDay,
} from '../../../lib/business-profile-types';
import HttpErrorNotice from '../../components/http-error-notice';

export default function AdminBusinessProfilePage() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loadStatus, setLoadStatus] = useState<number | undefined>();
  const [saveError, setSaveError] = useState('');
  const [saveStatus, setSaveStatus] = useState<number | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi.getBusinessProfile()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadStatus(error instanceof AdminApiError ? error.status : undefined);
          setLoadError(error instanceof Error ? error.message : 'No se pudo cargar el perfil del centro.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const openingHours: Partial<Record<BusinessProfileDay, string>> = {};

    for (const day of BUSINESS_PROFILE_DAYS) {
      const hours = String(values.get(`hours_${day.key}`) ?? '').trim();
      if (hours) openingHours[day.key] = hours;
    }

    setSaving(true);
    setSaveError('');
    setSaveStatus(undefined);
    setFieldErrors({});
    setNotice('');
    try {
      const updated = await adminApi.updateBusinessProfile({
        description: String(values.get('description') ?? '').trim() || null,
        address: String(values.get('address') ?? '').trim() || null,
        phone: String(values.get('phone') ?? '').trim() || null,
        whatsapp: String(values.get('whatsapp') ?? '').trim() || null,
        opening_hours: openingHours,
      });
      setProfile(updated);
      setNotice('El perfil del centro se ha actualizado.');
    } catch (error) {
      setSaveStatus(error instanceof AdminApiError ? error.status : undefined);
      if (error instanceof AdminApiError && Object.keys(error.validationErrors).length > 0) {
        setFieldErrors(error.validationErrors);
        setSaveError('Revisa los campos indicados.');
      } else {
        setSaveError(error instanceof Error ? error.message : 'No se pudo guardar el perfil.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-7">
        <header>
          <p className="mb-2 text-xs font-bold tracking-[0.16em] text-stone-600">CONTENIDO DEL CENTRO</p>
          <h1 className="font-serif text-4xl text-forest">Perfil de la web</h1>
          <p className="mt-2 text-stone-600">Estos datos aparecen en la página pública del centro.</p>
        </header>

        {loadError && <HttpErrorNotice message={loadError} status={loadStatus} />}
        {notice && <p className="rounded-lg bg-green-50 p-4 text-green-900" role="status">{notice}</p>}
        {!profile && !loadError && <p role="status" aria-live="polite">Cargando perfil…</p>}

        {profile && (
          <section className="rounded-xl border border-sage bg-white p-5 sm:p-7" aria-labelledby="profile-form-title">
            <h2 id="profile-form-title" className="mb-6 font-serif text-3xl text-forest">{profile.name}</h2>
            <form onSubmit={saveProfile} className="grid gap-5">
              <div>
                <label htmlFor="business-description" className="mb-2 block text-sm font-semibold">Descripción del centro</label>
                <textarea
                  id="business-description"
                  name="description"
                  rows={5}
                  maxLength={2000}
                  defaultValue={profile.description ?? ''}
                  aria-invalid={Boolean(fieldErrors.description?.length)}
                  aria-describedby={fieldErrors.description?.length ? 'business-description-error' : undefined}
                  className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                />
                {fieldErrors.description?.[0] && <p id="business-description-error" className="mt-1 text-sm text-red-800">{fieldErrors.description[0]}</p>}
              </div>

              <div>
                <label htmlFor="business-address" className="mb-2 block text-sm font-semibold">Dirección o ubicación</label>
                <input
                  id="business-address"
                  name="address"
                  maxLength={255}
                  autoComplete="street-address"
                  defaultValue={profile.address ?? ''}
                  aria-invalid={Boolean(fieldErrors.address?.length)}
                  aria-describedby={fieldErrors.address?.length ? 'business-address-error' : undefined}
                  className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                />
                {fieldErrors.address?.[0] && <p id="business-address-error" className="mt-1 text-sm text-red-800">{fieldErrors.address[0]}</p>}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="business-phone" className="mb-2 block text-sm font-semibold">Teléfono</label>
                  <input
                    id="business-phone"
                    name="phone"
                    type="tel"
                    maxLength={32}
                    autoComplete="tel"
                    defaultValue={profile.phone ?? ''}
                    aria-invalid={Boolean(fieldErrors.phone?.length)}
                    aria-describedby={fieldErrors.phone?.length ? 'business-phone-error' : undefined}
                    className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  />
                  {fieldErrors.phone?.[0] && <p id="business-phone-error" className="mt-1 text-sm text-red-800">{fieldErrors.phone[0]}</p>}
                </div>
                <div>
                  <label htmlFor="business-whatsapp" className="mb-2 block text-sm font-semibold">WhatsApp</label>
                  <input
                    id="business-whatsapp"
                    name="whatsapp"
                    type="tel"
                    maxLength={32}
                    autoComplete="tel"
                    defaultValue={profile.whatsapp ?? ''}
                    aria-invalid={Boolean(fieldErrors.whatsapp?.length)}
                    aria-describedby={fieldErrors.whatsapp?.length ? 'business-whatsapp-error' : undefined}
                    className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  />
                  {fieldErrors.whatsapp?.[0] && <p id="business-whatsapp-error" className="mt-1 text-sm text-red-800">{fieldErrors.whatsapp[0]}</p>}
                </div>
              </div>
              <p className="-mt-3 text-sm text-stone-600">Usa el prefijo internacional, por ejemplo +34. Deja el campo vacío si no quieres mostrar ese canal.</p>

              <fieldset className="grid gap-4">
                <legend className="text-sm font-semibold">Horario de atención</legend>
                <p className="-mt-2 text-sm text-stone-600">Indica el horario como texto libre (por ejemplo, «09:00–14:00 y 16:00–20:00» o «Cerrado»).</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {BUSINESS_PROFILE_DAYS.map(({ key, label }) => {
                    const errorKey = `opening_hours.${key}`;
                    const error = fieldErrors[errorKey]?.[0];
                    return (
                      <div key={key}>
                        <label htmlFor={`hours-${key}`} className="mb-2 block text-sm font-semibold">{label}</label>
                        <input
                          id={`hours-${key}`}
                          name={`hours_${key}`}
                          maxLength={100}
                          defaultValue={profile.opening_hours?.[key] ?? ''}
                          aria-invalid={Boolean(error)}
                          aria-describedby={error ? `hours-${key}-error` : undefined}
                          className="w-full rounded-lg border border-stone-300 px-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        />
                        {error && <p id={`hours-${key}-error`} className="mt-1 text-sm text-red-800">{error}</p>}
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              {saveError && <HttpErrorNotice message={saveError} status={saveStatus} />}
              <div>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  {saving ? 'Guardando…' : 'Guardar perfil'}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </AdminShell>
  );
}
