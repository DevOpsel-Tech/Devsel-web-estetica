import type { Metadata } from 'next';
import BookingAssistant from '../booking-assistant';
import ContactOptions from '../contact-options';
import { getPublicBusinessProfile } from '../../lib/public-business-profile';

export const metadata: Metadata = {
  title: 'Solicitar una cita | Estética · Bienestar',
  description: 'Contacta con el centro para consultar tratamientos y solicitar una cita.',
};

export default async function BookingPage() {
  const businessSlug = process.env.BUSINESS_SLUG || '';
  const profile = await getPublicBusinessProfile(businessSlug);
  const phone = profile?.phone || '';
  const whatsapp = profile?.whatsapp || '';
  const enableLocalAssistant = process.env.NODE_ENV !== 'production' && process.env.ENABLE_LOCAL_ASSISTANT === 'true' && Boolean(businessSlug);

  return (
    <>
      <header className="header">
        <a className="brand" href="/">ESTÉTICA <span>·</span> BIENESTAR</a>
        <nav aria-label="Navegación principal"><a href="/#servicios">Tratamientos</a><a href="/contacto">Contacto</a></nav>
        <a className="header-cta" href="/">Volver al inicio</a>
      </header>
      <main className="booking-page">
        <section className="booking-intro">
          <div className="wrap">
            <p className="eyebrow">TU PRÓXIMO MOMENTO DE BIENESTAR</p>
            <h1>Empecemos por<br /><em>lo que necesitas.</em></h1>
            <p>Contacta con el equipo para consultar tratamientos y solicitar una cita.</p>
          </div>
        </section>
        <section className="wrap booking-content" aria-label="Solicitud de cita">
          <div className="booking-aside">
            <p className="eyebrow">A TU RITMO</p>
            <h2>Estamos para<br /><em>escucharte.</em></h2>
            <p>Para consultar tratamientos o gestionar una cita, puedes escribir al equipo del centro por el canal que prefieras.</p>
            <div className="booking-assurance"><span aria-hidden="true">✓</span><p>Las citas quedan confirmadas únicamente cuando el centro te lo comunica.</p></div>
          </div>
          <div>
            <h2>Elige cómo <em>contactar.</em></h2>
            <ContactOptions phone={phone} whatsapp={whatsapp} showBookingLink={false} />
            {enableLocalAssistant && <BookingAssistant businessSlug={businessSlug} enableLocalAssistant />}
          </div>
        </section>
      </main>
      <footer><div className="wrap footer"><a href="/">ESTÉTICA · BIENESTAR</a><a href="/contacto">Formulario de contacto</a><span>Un espacio para cuidarte.</span></div></footer>
    </>
  );
}
