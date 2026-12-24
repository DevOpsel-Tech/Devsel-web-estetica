import type { BusinessProfile, BusinessProfileUpdate } from './business-profile-types';

export type AdminUser = {
  id: number;
  name: string;
  email: string;
};

export type AdminBusiness = { id: number; name: string; slug: string; role: string };

export function selectBusiness(id: number): void {
  sessionStorage.setItem('active_business_id', String(id));
}

async function activeBusinessId(): Promise<string> {
  const saved = sessionStorage.getItem('active_business_id');
  const response = await fetch('/api/admin/businesses', { headers: { Accept: 'application/json' }, credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) throw new AdminApiError('No se pudieron consultar los centros.', response.status);
  const businesses = await response.json() as AdminBusiness[];
  if (!businesses.length) throw new AdminApiError('Tu usuario no tiene ningún centro asignado.', 0);
  const selected = businesses.find((item) => String(item.id) === saved) ?? businesses[0];
  selectBusiness(selected.id);
  return String(selected.id);
}

export type AdminService = {
  id: number;
  name: string;
  description: string | null;
  price: number | string | null;
  duration: number | null;
  sort_order: number;
  active: boolean;
};

export type AdminServiceUpdate = Omit<AdminService, 'id'>;

export type AdminContact = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  read: boolean;
  created_at: string;
};

export type AdminValidationErrors = Record<string, string[]>;

export class AdminApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly validationErrors: AdminValidationErrors = {},
  ) {
    super(message);
    this.name = 'AdminApiError';
  }
}

let csrfRefreshRequired = false;

function getCsrfCookie(): string | null {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='));
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : null;
}

function responseMessage(payload: unknown, fallback: string): string {
  if (typeof payload === 'object' && payload !== null && 'message' in payload) {
    const message = payload.message;
    if (typeof message === 'string') return message;
  }
  return fallback;
}

function responseValidationErrors(payload: unknown): AdminValidationErrors {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('errors' in payload) ||
    typeof payload.errors !== 'object' ||
    payload.errors === null
  ) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(payload.errors).flatMap(([field, messages]) => {
      if (!Array.isArray(messages)) return [];
      const strings = messages.filter((message): message is string => typeof message === 'string');
      return strings.length > 0 ? [[field, strings]] : [];
    }),
  );
}

async function readPayload(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) return null;

  return response.json();
}

async function refreshCsrfToken(): Promise<void> {
  let response: Response;
  try {
    response = await fetch('/api/admin/csrf-cookie', {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw new AdminApiError('No se pudo obtener la cookie de seguridad.', 0);
  }
  const payload = await readPayload(response);

  if (!response.ok) {
    throw new AdminApiError(
      responseMessage(payload, 'No se pudo iniciar la sesión segura.'),
      response.status,
    );
  }

  if (getCsrfCookie() === null) {
    throw new AdminApiError('La API no devolvió el token CSRF esperado.', response.status);
  }
  csrfRefreshRequired = false;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);

  if (isMutation && (csrfRefreshRequired || getCsrfCookie() === null)) {
    await refreshCsrfToken();
  }

  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (
    path.startsWith('/api/admin/services') ||
    path.startsWith('/api/admin/contacts') ||
    path.startsWith('/api/admin/business-profile')
  ) {
    headers.set('X-Business-Id', await activeBusinessId());
  }
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');
  const csrfToken = isMutation ? getCsrfCookie() : null;
  if (csrfToken !== null) headers.set('X-XSRF-TOKEN', csrfToken);

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      method,
      headers,
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw new AdminApiError('No se pudo conectar con el servidor.', 0);
  }

  const payload = await readPayload(response);
  if (!response.ok) {
    if (response.status === 419) csrfRefreshRequired = true;
    throw new AdminApiError(
      responseMessage(payload, 'La solicitud no se pudo completar.'),
      response.status,
      responseValidationErrors(payload),
    );
  }

  return payload as T;
}

export const adminApi = {
  async requestPasswordReset(email: string): Promise<void> {
    await request('/api/admin/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
  },

  async resetPassword(email: string, token: string, password: string, passwordConfirmation: string): Promise<void> {
    await request('/api/admin/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, token, password, password_confirmation: passwordConfirmation }),
    });
  },

  async login(email: string, password: string): Promise<AdminUser> {
    const result = await request<{ user: AdminUser }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return result.user;
  },

  async currentUser(): Promise<AdminUser> {
    const result = await request<{ user: AdminUser }>('/api/admin/me');
    return result.user;
  },

  async logout(): Promise<void> {
    await request<void>('/api/admin/logout', { method: 'POST' });
    sessionStorage.removeItem('active_business_id');
  },

  listBusinesses(): Promise<AdminBusiness[]> {
    return request('/api/admin/businesses');
  },

  getBusinessProfile(): Promise<BusinessProfile> {
    return request('/api/admin/business-profile');
  },

  updateBusinessProfile(profile: BusinessProfileUpdate): Promise<BusinessProfile> {
    return request<BusinessProfile>('/api/admin/business-profile', {
      method: 'PATCH',
      body: JSON.stringify(profile),
    });
  },

  listServices(): Promise<AdminService[]> {
    return request<AdminService[]>('/api/admin/services');
  },

  createService(service: AdminServiceUpdate): Promise<AdminService> {
    return request<AdminService>('/api/admin/services', { method: 'POST', body: JSON.stringify(service) });
  },

  async deleteService(id: number): Promise<void> {
    await request(`/api/admin/services/${id}`, { method: 'DELETE' });
  },

  async updateService(id: number, service: AdminServiceUpdate): Promise<AdminService> {
    return request<AdminService>(
      `/api/admin/services/${id}`,
      { method: 'PATCH', body: JSON.stringify(service) },
    );
  },

  listContacts(page = 1): Promise<{ data: AdminContact[]; current_page: number; last_page: number }> {
    return request<{ data: AdminContact[]; current_page: number; last_page: number }>(`/api/admin/contacts?page=${page}`);
  },

  getContact(id: number): Promise<AdminContact> {
    return request<AdminContact>(`/api/admin/contacts/${id}`);
  },

  updateContact(id: number, read: boolean): Promise<AdminContact> {
    return request<AdminContact>(`/api/admin/contacts/${id}`, { method: 'PATCH', body: JSON.stringify({ read }) });
  },
};
