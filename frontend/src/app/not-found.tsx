import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6 py-12 text-ink">
      <section className="grid w-full max-w-4xl items-center gap-10 rounded-3xl bg-white p-7 shadow-sm sm:p-12 md:grid-cols-2" aria-labelledby="not-found-title">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-forest">ERROR 404 · PÁGINA NO ENCONTRADA</p>
          <h1 id="not-found-title" className="mt-5 font-serif text-4xl leading-tight text-forest sm:text-5xl">Esta página se ha tomado un descanso.</h1>
          <p className="mt-5 leading-7 text-stone-600">No encontramos la página que buscas. Puede que la dirección haya cambiado o ya no exista.</p>
          <Link href="/" className="mt-7 inline-flex rounded-lg bg-forest px-5 py-3 font-semibold text-white hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest">Volver al inicio</Link>
        </div>
        <Image src="https://http.cat/404.jpg" alt="" width={750} height={600} unoptimized className="h-auto w-full rounded-2xl bg-sage object-cover" />
      </section>
    </main>
  );
}
