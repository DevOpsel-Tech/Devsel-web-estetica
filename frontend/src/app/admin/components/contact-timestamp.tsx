type ContactTimestampProps = {
  value: string;
};

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
});

export default function ContactTimestamp({ value }: ContactTimestampProps) {
  const date = new Date(value);
  const label = Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);

  return <time dateTime={value}>{label}</time>;
}
