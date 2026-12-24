import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '../contact-form';

export const metadata: Metadata = {
  title: 'Contacto | Estética · Bienestar',
  description: 'Escríbenos para consultar sobre tratamientos o solicitar información.',
};

export default function ContactPage() {
  const businessSlug = process.env.BUSINESS_SLUG || '';

  return (
    <>
      <header className="header">
        <a className="brand" href="/">ESTÉTICA <span>·</span> BIENESTAR</a>
        <nav aria-label="Navegación principal">
          <a href="/#servicios">Tratamientos</a>
          <a href="/reservar">Solicitar cita</a>
        </nav>
        <a className="header-cta" href="/">Volver al inicio</a>
      </header>
      <main>
        <section className="wrap section contact contact-page-form" aria-labelledby="contact-title">
          <div>
            <p className="eyebrow">ESTAMOS AQUÍ PARA TI</p>
            <h1 id="contact-title">Hablemos de<br /><em>lo que necesitas.</em></h1>
            <p className="muted">Déjanos tu consulta y el equipo te responderá lo antes posible.</p>
            <Link className="text-link" href="/reservar">Prefiero solicitar una cita <span aria-hidden="true">↗</span></Link>
          </div>
          <ContactForm businessSlug={businessSlug} />
        </section>
      </main>
      <footer>
        <div className="wrap footer">
          <a href="/">ESTÉTICA · BIENESTAR</a>
          <a href="/reservar">Solicitar una cita</a>
          <span>Un espacio para cuidarte.</span>
        </div>
      </footer>
    </>
  );
}
