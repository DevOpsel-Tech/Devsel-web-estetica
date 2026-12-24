export type PublicService = {
  id: number;
  name: string;
  description: string | null;
  price: string | number | null;
  duration: number | null;
};

export async function getBusinessServices(businessSlug: string): Promise<PublicService[] | null> {
  if (!businessSlug) return null;

  try {
    const apiOrigin = process.env.API_ORIGIN || 'http://127.0.0.1:8000';
    const response = await fetch(
      `${apiOrigin}/api/businesses/${encodeURIComponent(businessSlug)}/services`,
      { cache: 'no-store' },
    );
    if (!response.ok) {
      console.error(`Public services API returned ${response.status}.`);
      return null;
    }
    return await response.json() as PublicService[];
  } catch (error) {
    console.error('Unable to load public services.', error instanceof Error ? error.name : 'Unknown error');
    return null;
  }
}
