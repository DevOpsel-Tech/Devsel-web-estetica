import Link from 'next/link';

type ContactOptionsProps = {
  phone?: string;
  whatsapp?: string;
  showBookingLink?: boolean;
};

const whatsappMessage = 'Hola, me gustaría consultar sobre un tratamiento y solicitar una cita. ¿Podrían ayudarme?';

function getPhoneHref(value: string) {
  const cleaned = value.trim().replace(/[^\d+]/g, '');
  return /^\+?\d{6,15}$/.test(cleaned) ? `tel:${cleaned}` : null;
}

function getWhatsAppHref(value: string) {
  const digits = value.replace(/\D/g, '');
  return /^\d{8,15}$/.test(digits)
    ? `https://wa.me/${digits}?text=${encodeURIComponent(whatsappMessage)}`
    : null;
}

export default function ContactOptions({
  phone = '',
  whatsapp = '',
  showBookingLink = true,
}: ContactOptionsProps) {
  const phoneHref = getPhoneHref(phone);
  const whatsappHref = getWhatsAppHref(whatsapp);

  return (
    <nav className="contact-options" aria-label="Canales de atención">
      {showBookingLink && <Link className="contact-option contact-option-primary" href="/reservar">
        <span className="contact-option-icon" aria-hidden="true">01</span>
        <span><strong>Consultar una cita</strong><small>Encuentra cómo contactar</small></span>
        <span aria-hidden="true">↗</span>
      </Link>}
      {whatsappHref && (
        <a
          className="contact-option"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir WhatsApp con un mensaje de consulta preparado, en una nueva pestaña"
        >
          <span className="contact-option-icon" aria-hidden="true">↗</span>
          <span><strong>WhatsApp</strong><small>Abre una consulta preparada</small></span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
      {phoneHref && (
        <a className="contact-option" href={phoneHref}>
          <span className="contact-option-icon" aria-hidden="true">↗</span>
          <span><strong>Llámanos</strong><small>{phone}</small></span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
      <Link className="contact-option" href="/contacto">
        <span className="contact-option-icon" aria-hidden="true">↗</span>
        <span><strong>Formulario</strong><small>Déjanos un mensaje</small></span>
        <span aria-hidden="true">↗</span>
      </Link>
    </nav>
  );
}
