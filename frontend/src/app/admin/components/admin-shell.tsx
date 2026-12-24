'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { AdminApiError, adminApi, selectBusiness, type AdminBusiness, type AdminUser } from '../../../lib/admin-api';
import HttpErrorNotice from '../../components/http-error-notice';

const navigation = [
  { href: '/admin/profile', label: 'Perfil web' },
  { href: '/admin/services', label: 'Servicios' },
  { href: '/admin/contacts', label: 'Contactos' },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [clientPathname, setClientPathname] = useState('');
  const [user, setUser] = useState<AdminUser | null>(null);
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [businessId, setBusinessId] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loadStatus, setLoadStatus] = useState<number | undefined>();
  const [logoutError, setLogoutError] = useState('');
  const [logoutStatus, setLogoutStatus] = useState<number | undefined>();
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setClientPathname(pathname);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    Promise.all([adminApi.currentUser(), adminApi.listBusinesses()])
      .then(([currentUser, items]) => {
        if (active) {
          setUser(currentUser);
          setBusinesses(items);
          const saved = sessionStorage.getItem('active_business_id');
          const chosen = items.find((item) => String(item.id) === saved) ?? items[0];
          if (chosen) { selectBusiness(chosen.id); setBusinessId(String(chosen.id)); }
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof AdminApiError && error.status === 401) {
          router.replace('/admin/login');
          return;
        }
        setLoadStatus(error instanceof AdminApiError ? error.status : undefined);
        setLoadError(error instanceof Error ? error.message : 'No se pudo validar la sesión.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retry, router]);

  async function logout() {
    setLogoutError('');
    setLogoutStatus(undefined);
    try {
      await adminApi.logout();
      router.replace('/admin/login');
    } catch (error) {
      if (error instanceof AdminApiError && error.status === 401) {
        router.replace('/admin/login');
        return;
      }
      setLogoutStatus(error instanceof AdminApiError ? error.status : undefined);
      setLogoutError(error instanceof Error ? error.message : 'No se pudo cerrar la sesión.');
    }
  }

  if (loading || (!user && !loadError)) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream px-6 text-forest">
        <p role="status" aria-live="polite">Comprobando la sesión…</p>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="grid min-h-screen place-items-center bg-cream px-6">
        <section className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-sm" aria-labelledby="session-error-title">
          <h1 id="session-error-title" className="font-serif text-3xl text-forest">No se pudo validar la sesión</h1>
          <div className="mt-4"><HttpErrorNotice message={loadError} status={loadStatus} /></div>
          <button
            type="button"
            className="mt-6 rounded-lg bg-forest px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            onClick={() => setRetry((value) => value + 1)}
          >
            Reintentar
          </button>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-sage bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <Link href="/admin/services" className="font-semibold tracking-[0.16em] text-forest">
              ESTÉTICA <span className="text-olive">·</span> ADMINISTRACIÓN
            </Link>
            <p className="mt-1 text-sm text-stone-600">Sesión de {user?.name}</p>
            {businesses.length > 0 && <label className="mt-2 block text-sm">Centro <select value={businessId} onChange={(event) => { selectBusiness(Number(event.target.value)); window.location.reload(); }} className="ml-2 rounded border border-sage p-1">{businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}</select></label>}
            {businesses.length === 0 && <p className="mt-2 text-sm">Tu usuario no tiene ningún centro asignado.</p>}
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-stone-400 bg-white px-4 py-2 text-sm font-semibold text-forest hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Cerrar sesión
          </button>
        </div>
        {logoutError && <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6 lg:px-8"><HttpErrorNotice message={logoutError} status={logoutStatus} /></div>}
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8 lg:py-12">
        <nav aria-label="Administración" className="flex gap-2 lg:flex-col">
          {navigation.map((item) => {
            const active = clientPathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                  active ? 'bg-forest text-white' : 'text-forest hover:bg-sage'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
