import ContactForm from './contact-form';
import ContactOptions from './contact-options';
import { getBusinessServices } from '../lib/business-services';
import { getPublicBusinessProfile } from '../lib/public-business-profile';
import { BUSINESS_PROFILE_DAYS } from '../lib/business-profile-types';

export default async function Home() {
  const businessSlug = process.env.BUSINESS_SLUG || '';
  const [services, profile] = await Promise.all([
    getBusinessServices(businessSlug),
    getPublicBusinessProfile(businessSlug),
  ]);
  const phone = profile?.phone || '';
  const whatsapp = profile?.whatsapp || '';
  const openingHours = profile?.opening_hours ?? {};
  const hasProfileDetails = profile !== null;

  return (
    <>
      <header className="header">
        <a className="brand" href="#inicio">ESTÉTICA <span>·</span> BIENESTAR</a>
        <nav aria-label="Navegación principal">
          <a href="#servicios">Tratamientos</a>
          <a href="#como-funciona">Cómo funciona</a>
          {hasProfileDetails && <a href="#centro">El centro</a>}
          <a href="#contacto">Contacto</a>
        </nav>
        <a className="header-cta" href="/reservar">Solicitar cita <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div className="wrap hero-copy">
            <p className="eyebrow">UN MOMENTO PARA TI</p>
            <h1>Tu bienestar,<br /><em>a tu manera.</em></h1>
            <p className="intro">Descubre tratamientos pensados para ti y encuentra el modo más cómodo de dar el primer paso.</p>
            <div className="hero-actions">
              <a className="button" href="/reservar">Consultar una cita <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="#servicios">Explorar tratamientos <span aria-hidden="true">↓</span></a>
            </div>
            <p className="hero-caption">Atención personal · Solicitud sencilla · Confirmación por el centro</p>
          </div>
          <div className="hero-art">
            <div className="hero-art-note">
              <span className="hero-art-index">01 — 03</span>
              <p>Un espacio para<br /><em>escucharte.</em></p>
              <span>EL CUIDADO EMPIEZA CONTIGO</span>
            </div>
            <div className="orb" aria-hidden="true" />
          </div>
        </section>

        <section id="servicios" className="wrap section">
          <div className="section-heading">
            <div><p className="eyebrow">NUESTROS TRATAMIENTOS</p><h2>Tu cuidado,<br /><em>a tu medida.</em></h2></div>
            <p className="muted">Cuéntanos qué estás buscando y te ayudaremos a encontrar el tratamiento adecuado para ti.</p>
          </div>
          {services === null ? (
            <p className="catalog-notice">El catálogo no está disponible en este momento. Puedes escribirnos para consultar.</p>
          ) : services.length === 0 ? (
            <p className="catalog-notice">Estamos preparando nuestro catálogo. Contacta con nosotros para más información.</p>
          ) : (
            <div className="services">
              {services.map((service, index) => (
                <article key={service.id}>
                  <span className="number">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <div className="service-meta">
                    {service.duration != null && <span>{service.duration} min</span>}
                    {service.price != null && <span>{Number(service.price).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</span>}
                  </div>
                  <a className="service-link" href="/reservar">Consultar este tratamiento <span aria-hidden="true">↗</span></a>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="como-funciona" className="how-it-works">
          <div className="wrap">
            <p className="eyebrow">ASÍ DE FÁCIL</p>
            <div className="section-heading">
              <h2>Una conversación<br /><em>y empezamos.</em></h2>
              <p className="muted">Sin elegir a ciegas: dinos qué necesitas y el equipo te ayudará con los siguientes pasos.</p>
            </div>
            <ol className="booking-steps">
              <li><span>01</span><h3>Cuéntanos</h3><p>Consulta nuestros tratamientos y contacta con el centro.</p></li>
              <li><span>02</span><h3>Indica tu preferencia</h3><p>Cuéntale al equipo qué día y horario te vienen bien.</p></li>
              <li><span>03</span><h3>Te confirmamos</h3><p>El centro revisará la disponibilidad y se pondrá en contacto contigo.</p></li>
            </ol>
            <p className="availability-note">La agenda online en tiempo real todavía no está disponible; ninguna solicitud queda confirmada automáticamente.</p>
          </div>
        </section>

        <section className="wrap section contact-channels">
          <div className="section-heading">
            <div><p className="eyebrow">A TU MANERA</p><h2>Elige cómo<br /><em>hablamos.</em></h2></div>
            <p className="muted">Empieza por el canal que te resulte más cómodo. Si prefieres, también puedes dejarnos un mensaje.</p>
          </div>
          <ContactOptions phone={phone} whatsapp={whatsapp} />
        </section>

        {hasProfileDetails && profile && (
          <section id="centro" className="about">
            <div className="wrap about-inner">
              <p className="eyebrow">CONÓCENOS</p>
              <h2>{profile.name}</h2>
              {profile.description && <p>{profile.description}</p>}
              {profile.address && (
                <div className="business-profile-detail">
                  <h3>Ubicación</h3>
                  <address>{profile.address}</address>
                </div>
              )}
              {BUSINESS_PROFILE_DAYS.some(({ key }) => openingHours[key]?.trim()) && (
                <div className="business-profile-detail">
                  <h3>Horario de atención</h3>
                  <dl className="business-opening-hours">
                    {BUSINESS_PROFILE_DAYS.map(({ key, label }) => openingHours[key]?.trim() && (
                      <div key={key}>
                        <dt>{label}</dt>
                        <dd>{openingHours[key]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </section>
        )}

        <section id="contacto" className="wrap section contact">
          <div>
            <p className="eyebrow">ESTAMOS AQUÍ PARA TI</p>
            <h2>¿Tienes alguna<br />pregunta?</h2>
            <p className="muted">Déjanos un mensaje y el equipo te responderá lo antes posible.</p>
          </div>
          <ContactForm businessSlug={businessSlug} />
        </section>
      </main>

      <footer>
        <div className="wrap footer">
          <span>ESTÉTICA · BIENESTAR</span>
          <a href="/reservar">Solicitar una cita <span aria-hidden="true">↗</span></a>
          <span>Un espacio para cuidarte.</span>
        </div>
      </footer>
    </>
  );
}
