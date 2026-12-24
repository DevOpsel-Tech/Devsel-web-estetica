'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6 py-12 text-ink">
      <section className="grid w-full max-w-4xl items-center gap-10 rounded-3xl bg-white p-7 shadow-sm sm:p-12 md:grid-cols-2" aria-labelledby="error-title">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-forest">ALGO HA FALLADO</p>
          <h1 id="error-title" className="mt-5 font-serif text-4xl leading-tight text-forest sm:text-5xl">Necesitamos un pequeño respiro.</h1>
          <p className="mt-5 leading-7 text-stone-600">No hemos podido cargar esta página. Inténtalo de nuevo o vuelve al inicio.</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button type="button" onClick={reset} className="rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest">Intentar de nuevo</button>
            <Link href="/" className="font-semibold text-forest underline underline-offset-4">Volver al inicio</Link>
          </div>
        </div>
        <Image src="https://http.dog/500.jpg" alt="" width={750} height={600} unoptimized className="h-auto w-full rounded-2xl bg-sage object-cover" />
      </section>
    </main>
  );
}
