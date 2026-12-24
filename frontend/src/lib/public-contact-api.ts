export type PublicContactInput = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export class PublicContactError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'PublicContactError';
  }
}

export async function sendBusinessContact(
  businessSlug: string,
  input: PublicContactInput,
): Promise<void> {
  if (!businessSlug) {
    throw new PublicContactError('El centro todavía no está configurado.');
  }

  let response: Response;
  try {
    response = await fetch(`/api/businesses/${encodeURIComponent(businessSlug)}/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(input),
    });
  } catch {
    throw new PublicContactError('No se pudo conectar con el centro. Inténtalo de nuevo.');
  }

  if (response.ok) return;

  let message = 'No se pudo enviar el mensaje. Revisa los datos e inténtalo de nuevo.';
  try {
    const body: unknown = await response.json();
    if (
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
    ) {
      message = body.message;
    }
  } catch {
    // Keep the user-facing fallback for non-JSON API errors.
  }

  throw new PublicContactError(message, response.status);
}
