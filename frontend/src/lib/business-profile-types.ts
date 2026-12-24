export const BUSINESS_PROFILE_DAYS = [
  { key: 'monday', label: 'Lunes' },
  { key: 'tuesday', label: 'Martes' },
  { key: 'wednesday', label: 'Miércoles' },
  { key: 'thursday', label: 'Jueves' },
  { key: 'friday', label: 'Viernes' },
  { key: 'saturday', label: 'Sábado' },
  { key: 'sunday', label: 'Domingo' },
] as const;

export type BusinessProfileDay = typeof BUSINESS_PROFILE_DAYS[number]['key'];

export type BusinessProfile = {
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  opening_hours: Partial<Record<BusinessProfileDay, string>> | null;
};

export type BusinessProfileUpdate = Omit<BusinessProfile, 'name'>;
